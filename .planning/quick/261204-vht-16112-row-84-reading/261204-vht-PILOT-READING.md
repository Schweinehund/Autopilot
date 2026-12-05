# Row 84 follow-up reading (host name withheld)

The same pilot Mac, macOS 27.2.1, run from the admin account after Intune reported the updated first pilot custom profile installed at 2026-12-05T04:26Z. The update added one `com.apple.screensaver` payload (`askForPassword` true, `askForPasswordDelay` 0), recipe 21 Step 5's Screensaver settings, which the tenant's Step 5 policy lacks. The check script is unchanged.

script exit status: 0
checked=2026-12-05T04:39:12Z rules=96 fail=25 system_settings_system_wide_preferences_configure os_sudo_timeout_configure audit_control_owner_configure system_settings_time_server_configure system_settings_smbd_disable audit_auditd_enabled os_sudo_log_enforce os_external_apfs_hfs_volumes_encrypted audit_control_group_configure system_settings_loginwindow_loginwindowtext_enable system_settings_rae_disable pwpolicy_minimum_length_enforce system_settings_bluetooth_sharing_disable os_password_hint_remove audit_files_mode_configure os_install_log_retention_configure pwpolicy_account_lockout_enforce os_nfsd_disable system_settings_software_update_app_update_enforce pwpolicy_history_enforce os_home_folders_secure os_unlock_active_user_session_disable audit_retention_configure system_settings_wake_network_access_disable pwpolicy_max_lifetime_enforce

Delta from the 261204-tb2 post-build reading: only `system_settings_screensaver_password_enforce` (row 84) left the fail list, so 71 pass and 25 fail.
