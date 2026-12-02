# fixture
```sh
#!/bin/sh
# Turn on Location Services and automatic time zone. Runs as root from Intune.
# Community method, not a Microsoft or Apple statement. [PILOT]
LS=/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd
TZA=/Library/Preferences/com.apple.timezone.auto
TIMED=/private/var/db/timed/Library/Preferences/com.apple.timed.plist
DTP=/private/var/db/timed/Library/Preferences/com.apple.preferences.datetime.plist
OWNER=_timed:_timed

val() { /usr/bin/defaults read "$1" "$2" 2>/dev/null; }
own() { /usr/bin/stat -f %Su:%Sg "$1" 2>/dev/null; }
# An item is on when its value reads 1. A timed file also needs the right owner.
on() { [ "$(val "$1" "$2")" = 1 ]; }
on_owned() { on "$1" "$2" && [ "$(own "$1")" = "$OWNER" ]; }

fail=0
ls_changed=0

if ! on "$LS" LocationServicesEnabled; then
  echo "Writing LocationServicesEnabled"
  /usr/bin/defaults write "$LS" LocationServicesEnabled -int 1 || fail=1
  ls_changed=1
fi
if ! on "$TZA" Active; then
  echo "Writing com.apple.timezone.auto Active"
  /usr/bin/defaults write "$TZA" Active -bool YES || fail=1
fi
for item in "$TIMED:TMAutomaticTimeZoneEnabled" "$DTP:timezoneset"; do
  file=${item%%:*}
  key=${item#*:}
  if ! on_owned "$file" "$key"; then
    echo "Writing $key and setting the owner to $OWNER"
    /usr/bin/defaults write "$file" "$key" -bool YES || fail=1
    /usr/sbin/chown "$OWNER" "$file" || fail=1
  fi
done
if [ "$ls_changed" = 1 ]; then
  echo "Restarting locationd"
  /usr/bin/killall locationd 2>/dev/null
fi

# Read every item back. This reads the files the script wrote, so it can't show that macOS honors them.
on "$LS" LocationServicesEnabled || { echo "Read-back failed: LocationServicesEnabled"; fail=1; }
on "$TZA" Active || { echo "Read-back failed: com.apple.timezone.auto Active"; fail=1; }
on_owned "$TIMED" TMAutomaticTimeZoneEnabled || { echo "Read-back failed: TMAutomaticTimeZoneEnabled or its owner"; fail=1; }
on_owned "$DTP" timezoneset || { echo "Read-back failed: timezoneset or its owner"; fail=1; }

[ "$fail" = 0 ] && echo "Location Services and automatic time zone are on"
exit "$fail"
```

```sh
#!/bin/sh
# Report Location Services and automatic time zone as one line. Runs from Intune as a custom attribute.
LS=/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd
TZA=/Library/Preferences/com.apple.timezone.auto
TIMED=/private/var/db/timed/Library/Preferences/com.apple.timed.plist

on() { [ "$(/usr/bin/defaults read "$1" "$2" 2>/dev/null)" = 1 ]; }
flag() { if "$@"; then echo 1; else echo 0; fi; }
timed_ok() { on "$TIMED" TMAutomaticTimeZoneEnabled && [ "$(/usr/bin/stat -f %Su:%Sg "$TIMED" 2>/dev/null)" = "_timed:_timed" ]; }

zone=$(/usr/bin/readlink /etc/localtime 2>/dev/null | /usr/bin/sed 's#.*/zoneinfo/##')
echo "ls=$(flag on "$LS" LocationServicesEnabled) tzauto=$(flag on "$TZA" Active) tztimed=$(flag timed_ok) zone=${zone:-unknown}"
```
