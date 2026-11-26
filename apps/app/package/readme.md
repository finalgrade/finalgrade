# CLI


## Systemd

# /etc/systemd/system/finalgrade.service
[Service]
WorkingDirectory=/var/lib/schools/123/runtime/nodejs
ExecStartPre=/bin/sh /var/lib/schools/123/runtime/scripts/maybe-npm-ci.sh /var/lib/schools/123/runtime/nodejs
ExecStart=/usr/bin/npm exec finalgrade
Restart=on-failure
RestartPreventExitStatus=0   # Kein Restart bei normalem exit(0)
RestartForceExitStatus=23    # Immer Restart bei exit(23)
StandardOutput=journal        # Logs via journalctl
Environment=RESTART_VIA_PROCESS_MANAGER=true