#!/usr/bin/env bash
# Samples Firefox processes and memory once a second until killed. Read only.
while true; do
  ts=$(date -u +%H:%M:%S)
  ff=$(ps -eo rss=,nlwp=,comm= | awk 'tolower($3) ~ /firefox|content|web content|isolated|rdd|socket|forkserver/ {n++; r+=$1; t+=$2} END {printf "%d procs %d MB %d threads", n, r/1024, t}')
  mem=$(free -m | awk '/Mem:/ {printf "used %d MB avail %d MB", $3, $7}')
  shm=$(df -m /dev/shm 2>/dev/null | awk 'NR==2 {printf "shm used %d MB", $3}')
  cg=""; [ -r /sys/fs/cgroup/memory.current ] && cg="cg $(( $(cat /sys/fs/cgroup/memory.current) / 1048576 )) MB"
  ev=""; [ -r /sys/fs/cgroup/memory.events ] && ev="events $(tr '\n' ' ' < /sys/fs/cgroup/memory.events)"
  echo "$ts | $ff | $mem | $shm | $cg | $ev"
  sleep 1
done
