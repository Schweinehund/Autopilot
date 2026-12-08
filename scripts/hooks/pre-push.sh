#!/usr/bin/env bash
# Pre-push hook: rejects any push that would publish the v1.22 landing branch's
# archived local history, and rejects any push that directly targets a
# refs/archive/* ref on the remote.
# Install (manual, per-developer): cp scripts/hooks/pre-push.sh .git/hooks/pre-push && chmod +x .git/hooks/pre-push
# Rationale: Phase 159 D-08. v1.22/154-style-landing carried a since-scrubbed
# value in its local commit history (Phase 159 Task 1 scrub); the branch was
# squashed onto master via plumbing and archived at refs/archive/v1.22-landing,
# then deleted. That archived history must never reach a remote. This hook is
# an opt-in, per-clone mechanical guard against the archived history reaching
# a remote push -- it must be manually installed (see README.md "Install
# (one-time per clone)") and is bypassable via `git push --no-verify`; it is
# fast local feedback, not an enforced or CI-backed control.
#
# Second job (backlog 999.49 W1; owner ruling 2026-12-03: local only, never CI):
# after the per-ref checks, run the 161.11 count-only tenant needle scan over the
# objects this push would publish (every new blob at every pushed commit, plus the
# commit and tag objects) and block on any hit. The ledger location comes from the
# env var AUTOPILOT_NEEDLE_LEDGER, else `git config --type=path autopilot.needleLedger`,
# which lives in the untracked .git/config. Output is the tool's count line and the
# hit paths only, never a needle or the ledger path. With no ledger configured, or
# the file missing, the scan is SKIPPED with a loud stderr WARNING and the push is
# allowed. With a ledger configured, a missing scan tool or a tool failure blocks.
#
# Third job (161.14 D-23, T-161.14-18; local only, never CI): after the tenant scan, run
# `check-phase-161.14.mjs --range` over the same revisions: every added line and every
# commit message this push would publish, matched against the private GPO needle file. The
# file comes from the env var AUTOPILOT_GPO_NEEDLES, else `git config --type=path
# autopilot.gpoNeedles` in the untracked .git/config. Output is the leaf's count line and
# the hit paths only, never a needle, a record or the file's path. With nothing configured,
# or the file unreadable, the scan is SKIPPED with a stderr WARNING and the push is
# allowed. With a file configured, a missing leaf, a hit or a leaf failure blocks.

set -e

# git invokes: pre-push <remote name> <remote url>, then feeds stdin lines of
# "<local ref> SP <local sha> SP <remote ref> SP <remote sha>" LF, one per ref
# being pushed.
remote_name="$1"
scan_revs=()

# Full 40-character object name of the scrub-source commit. Seven tracked
# planning files already name this commit, so recording it here discloses
# nothing new (159-CONTEXT.md D-08).
SCRUB_SOURCE_SHA="9a1148156e049bc4ff9cf208de869739a8ff5d43"

while read -r local_ref local_sha remote_ref remote_sha; do
  # 1. Deletion pushes: local SHA is all zeros. Nothing to scan. Allow.
  if [ "$local_sha" = "0000000000000000000000000000000000000000" ]; then
    continue
  fi

  # 4. Reject any refspec whose remote ref is under refs/archive/, regardless
  # of what it carries. The archive ref exists to be a local-only recovery
  # point; it is never a legitimate push target.
  case "$remote_ref" in
    refs/archive/*)
      echo "pre-push: REJECTED - '$remote_ref' is a refs/archive/* ref and must never be pushed" >&2
      exit 1
      ;;
  esac

  # 5. Collect what the needle scan below must cover.
  scan_revs+=("$local_sha")
  if [ "$remote_sha" != "0000000000000000000000000000000000000000" ]; then
    scan_revs+=("^$remote_sha")
  fi

  # 2. Compute the range of commits this push would introduce on the remote.
  if [ "$remote_sha" = "0000000000000000000000000000000000000000" ]; then
    # New ref on the remote: there is no remote tip to diff against, so the
    # range is everything reachable from the local ref that isn't already
    # reachable from any of this remote's tracking refs.
    range_commits="$(git rev-list "$local_sha" --not --remotes="$remote_name")"
  else
    range_commits="$(git rev-list "${remote_sha}..${local_sha}")"
  fi

  # 3. Reject if the range contains the scrub-source commit. Whole-line match
  # (git rev-list prints one full 40-character SHA per line); check the grep
  # exit status explicitly rather than relying on `set -e` to propagate it,
  # since grep's own non-match exit status inside a pipeline/subshell is easy
  # to lose.
  if printf '%s\n' "$range_commits" | grep -qx -- "$SCRUB_SOURCE_SHA"; then
    echo "pre-push: REJECTED - range for '$local_ref' -> '$remote_ref' contains the archived scrub-source commit ($SCRUB_SOURCE_SHA)" >&2
    exit 1
  fi
done

# 5. Tenant needle scan. Runs once, after the loop, so the tool cannot read the ref lines on stdin.
if [ "${#scan_revs[@]}" -gt 0 ]; then
  ledger="${AUTOPILOT_NEEDLE_LEDGER:-}"
  [ -n "$ledger" ] || ledger="$(git config --type=path --get autopilot.needleLedger || true)"
  if [ -z "$ledger" ] || [ ! -f "$ledger" ]; then
    echo "pre-push: WARNING - tenant needle scan SKIPPED: no readable ledger configured." >&2
    echo "pre-push: WARNING - set env var AUTOPILOT_NEEDLE_LEDGER or git config key autopilot.needleLedger." >&2
  else
    scan_tool=""
    for cand in .planning/phases/161.11-*/research-tools/161.11-needle-scan.mjs \
                .planning/milestones/*-phases/161.11-*/research-tools/161.11-needle-scan.mjs; do
      if [ -f "$cand" ]; then scan_tool="$cand"; break; fi
    done
    if [ -z "$scan_tool" ]; then
      echo "pre-push: REJECTED - needle ledger configured but scan tool not found" >&2
      echo "pre-push: fix the ledger setting, or bypass with 'git push --no-verify'" >&2
      exit 1
    fi
    rc=0
    node "$scan_tool" "$ledger" --push "${scan_revs[@]}" --not --remotes="$remote_name" < /dev/null || rc=$?
    if [ "$rc" -ne 0 ]; then
      echo "pre-push: REJECTED - tenant needle scan exited $rc (1 = hits or an empty ledger, 2 = ledger unreadable; counts and paths above)" >&2
      exit 1
    fi
  fi
fi

# 6. GPO needle scan (161.14 D-23). Same revisions as step 5, after the tenant scan.
if [ "${#scan_revs[@]}" -gt 0 ]; then
  gpo="${AUTOPILOT_GPO_NEEDLES:-}"
  [ -n "$gpo" ] || gpo="$(git config --type=path --get autopilot.gpoNeedles || true)"
  if [ -z "$gpo" ] || [ ! -f "$gpo" ] || [ ! -r "$gpo" ]; then
    echo "pre-push: WARNING - GPO needle scan SKIPPED: no readable needle file configured." >&2
    echo "pre-push: WARNING - set env var AUTOPILOT_GPO_NEEDLES or git config key autopilot.gpoNeedles." >&2
  else
    gpo_tool=""
    # The second candidate is the archive convention's location; no leaf has ever been archived there, so it is untested.
    for cand in scripts/validation/check-phase-161.14.mjs                 .planning/milestones/*-phases/161.14-*/check-phase-161.14.mjs; do
      if [ -f "$cand" ]; then gpo_tool="$cand"; break; fi
    done
    if [ -z "$gpo_tool" ]; then
      echo "pre-push: REJECTED - GPO needle file configured but check-phase-161.14.mjs not found" >&2
      echo "pre-push: fix the needle file setting, or bypass with 'git push --no-verify'" >&2
      exit 1
    fi
    rc=0
    AUTOPILOT_GPO_NEEDLES="$gpo" node "$gpo_tool" --range "${scan_revs[@]}" --not --remotes="$remote_name" < /dev/null || rc=$?
    if [ "$rc" -ne 0 ]; then
      echo "pre-push: REJECTED - GPO needle scan exited $rc (1 = a hit, an unusable needle file or a refused range; counts and paths above)" >&2
      exit 1
    fi
  fi
fi

echo "pre-push: OK - no archived history and no refs/archive/* target detected"
exit 0
