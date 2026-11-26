export const BIN = {
  caddy: '/usr/bin/caddy',
  cat: '/usr/bin/cat',
  chmod: '/usr/bin/chmod',
  chown: '/usr/bin/chown',
  find: '/usr/bin/find',
  getent: '/usr/bin/getent',
  groupdel: '/usr/sbin/groupdel',
  id: '/usr/bin/id',
  mkdir: '/usr/bin/mkdir',
  node: '/usr/bin/node',
  npm: '/usr/bin/npm',
  rm: '/usr/bin/rm',
  setpriv: '/usr/bin/setpriv',
  sudo: '/usr/bin/sudo',
  systemctl: '/usr/bin/systemctl',
  systemdAnalyze: '/usr/bin/systemd-analyze',
  systemdRun: '/usr/bin/systemd-run',
  tee: '/usr/bin/tee',
  useradd: '/usr/sbin/useradd',
  userdel: '/usr/sbin/userdel',
}

// everything TenantFs spawns, see data-sources/tenant-fs.ts
export const TENANT_FS_BINARIES = [
  BIN.setpriv,
  BIN.cat,
  BIN.find,
  BIN.mkdir,
  BIN.rm,
  BIN.tee,
]

// everything the sandboxed app build needs, see library/helper/linux/app-build.ts
export const APP_BUILD_BINARIES = [
  BIN.systemdRun,
  BIN.chown,
  BIN.chmod,
  BIN.find,
  BIN.npm,
]
