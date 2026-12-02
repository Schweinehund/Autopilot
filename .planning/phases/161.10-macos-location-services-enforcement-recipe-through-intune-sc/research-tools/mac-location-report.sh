#!/bin/sh
# Report Location Services and automatic time zone as one line. Runs from Intune as a custom attribute.
LS=/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd
TZA=/Library/Preferences/com.apple.timezone.auto
TIMED=/private/var/db/timed/Library/Preferences/com.apple.timed.plist

on() { [ "$(/usr/bin/defaults read "$1" "$2" 2>/dev/null)" = 1 ]; }
flag() { if "$1" "$2" "$3"; then echo 1; else echo 0; fi; }
timed_ok() { on "$TIMED" TMAutomaticTimeZoneEnabled && [ "$(/usr/bin/stat -f %Su:%Sg "$TIMED" 2>/dev/null)" = "_timed:_timed" ]; }

zone=$(/usr/bin/readlink /etc/localtime 2>/dev/null | /usr/bin/sed 's#.*/zoneinfo/##')
echo "ls=$(flag on "$LS" LocationServicesEnabled) tzauto=$(flag on "$TZA" Active) tztimed=$(flag timed_ok) zone=${zone:-unknown}"
