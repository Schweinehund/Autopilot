#!/bin/sh
# Start OneDrive at first login. Waits for the Microsoft 365 install to put OneDrive in place.
exe=/Applications/OneDrive.app/Contents/MacOS/OneDrive
i=0
while [ ! -x "$exe" ]; do
  i=$((i + 1))
  [ "$i" -gt 90 ] && { echo "OneDrive not installed after 45 minutes"; exit 1; }
  sleep 30
done
/usr/bin/pgrep -xq OneDrive || /usr/bin/open -a /Applications/OneDrive.app
