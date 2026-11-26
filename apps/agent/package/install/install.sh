#!/bin/sh

# Installation script for Finalgrade Agent.
# Idempotent: It can be run multiple times without intentionally
# damaging an existing installation.
#
# This file is published standalone (e.g. downloaded via curl) and must
# therefore not depend on any other file.
#
# Usage:
#   sudo ./install.sh          # install the released npm package (default)
#   sudo ./install.sh dev      # only provision OS prerequisites for local
#                               # development from a repository checkout,
#                               # skip the npm release install

# Exit immediately if a command exits with a non-zero status.
set -eu

MODE="${1:-install}"

case "${MODE}" in
  install | dev) ;;
  *)
    echo "Usage: $0 [install|dev]" >&2
    exit 1
    ;;
esac

BASE_PATH="/opt/finalgrade"
AGENT_USER="finalgrade-agent"
AGENT_GROUP="finalgrade-agent"
BUILD_USER="finalgrade-build"
BUILD_GROUP="finalgrade-build"
AGENT_PACKAGE="@finalgrade/agent"
AGENT_VERSION="0.0.1"

AGENT_ENTRYPOINT="${BASE_PATH}/node_modules/@finalgrade/agent/dist/agent.mjs"
HELPER_ENTRYPOINT="${BASE_PATH}/node_modules/@finalgrade/agent/dist/priv-helper.mjs"

AGENT_BIN="${BASE_PATH}/bin/agent"
HELPER_BIN="${BASE_PATH}/bin/priv-helper"

SUDOERS_FILE="/etc/sudoers.d/finalgrade-agent"
SYSTEM_LINK="/usr/local/bin/finalgrade"

if [ "$(id -u)" -ne 0 ]; then
  echo "This installation script must be run as root." >&2
  echo "Run: sudo ./install.sh" >&2
  exit 1
fi

echo "Installing Finalgrade Agent ${AGENT_VERSION} (mode: ${MODE})..."

# --------------------------------------------------------------------
# Base dependencies
# --------------------------------------------------------------------

# Remove NodeSource apt configuration from older versions of this script;
# Node.js is now installed directly from nodejs.org (see below), and a
# stale entry here would keep breaking "apt-get update" on codenames that
# NodeSource does not (yet) publish a Release file for (e.g. trixie).
rm -f \
  /usr/share/keyrings/nodesource.gpg \
  /etc/apt/sources.list.d/nodesource.list \
  /etc/apt/sources.list.d/nodesource.sources \
  /etc/apt/preferences.d/nodejs \
  /etc/apt/preferences.d/nsolid

apt-get update

DEBIAN_FRONTEND=noninteractive apt-get install -y \
  ca-certificates \
  curl \
  gnupg \
  debian-keyring \
  debian-archive-keyring \
  apt-transport-https \
  sudo

# --------------------------------------------------------------------
# Finalgrade system user and group
# --------------------------------------------------------------------

if ! getent group "${AGENT_GROUP}" >/dev/null 2>&1; then
  echo "Creating group ${AGENT_GROUP}..."
  groupadd --system "${AGENT_GROUP}"
else
  echo "Group ${AGENT_GROUP} already exists."
fi

if ! id "${AGENT_USER}" >/dev/null 2>&1; then
  echo "Creating user ${AGENT_USER}..."

  useradd \
    --system \
    --gid "${AGENT_GROUP}" \
    --no-create-home \
    --home-dir /nonexistent \
    --shell /usr/sbin/nologin \
    "${AGENT_USER}"
else
  echo "User ${AGENT_USER} already exists."
fi

# Verify existing account properties.

actual_group="$(id -gn "${AGENT_USER}")"

if [ "${actual_group}" != "${AGENT_GROUP}" ]; then
  echo "User ${AGENT_USER} has unexpected primary group: ${actual_group}" >&2
  exit 1
fi

# Unprivileged user the helper uses to run npm lifecycle scripts of app
# releases. It owns nothing but throw-away build directories.

if ! getent group "${BUILD_GROUP}" >/dev/null 2>&1; then
  echo "Creating group ${BUILD_GROUP}..."
  groupadd --system "${BUILD_GROUP}"
else
  echo "Group ${BUILD_GROUP} already exists."
fi

if ! id "${BUILD_USER}" >/dev/null 2>&1; then
  echo "Creating user ${BUILD_USER}..."

  useradd \
    --system \
    --gid "${BUILD_GROUP}" \
    --no-create-home \
    --home-dir /nonexistent \
    --shell /usr/sbin/nologin \
    "${BUILD_USER}"
else
  echo "User ${BUILD_USER} already exists."
fi

actual_build_group="$(id -gn "${BUILD_USER}")"

if [ "${actual_build_group}" != "${BUILD_GROUP}" ]; then
  echo "User ${BUILD_USER} has unexpected primary group: ${actual_build_group}" >&2
  exit 1
fi

# --------------------------------------------------------------------
# Node.js and npm
#
# Installed straight from nodejs.org rather than via NodeSource, whose
# apt repository is pinned to specific Debian/Ubuntu codenames and
# regularly lacks a Release file for the current release (e.g. trixie).
# The tarball and its detached signature are still fetched over TLS,
# and the archive is verified against both the official Node.js release
# GPG keys and its published SHA256 checksum before it is extracted.
# --------------------------------------------------------------------

NODE_MAJOR_VERSION="26"
NODE_INSTALL_ROOT="/usr/local/lib/nodejs"
NODE_DIST_BASE_URL="https://nodejs.org/dist/latest-v${NODE_MAJOR_VERSION}.x"

# Official Node.js release signing keys, see https://github.com/nodejs/node#release-keys
NODE_RELEASE_KEYS="
  5BE8A3F6C8A5C01D106C0AD820B1A390B168D356
  DD792F5973C6DE52C432CBDAC77ABFA00DDBF2B7
  CC68F5A3106FF448322E48ED27F5E38D5B0A215F
  890C08DB8579162FEE0DF9DB8BEAB4DFCF555EF4
  C82FA3AE1CBEDC6BE46B9360C43CEC45C17AB93C
  108F52B48DB57BB0CC439B2997B01419BD92F80A
  655F3B5C1FB3FA8D1A0CA6BDE4A7D232B936D2FD
  A363A499291CBBC940DD62E41F10027AF002F8B0
"

current_node_major=""

if [ -x /usr/bin/node ]; then
  current_node_major="$(/usr/bin/node -e 'process.stdout.write(process.versions.node.split(".")[0])' 2>/dev/null || true)"
fi

if [ "${current_node_major}" != "${NODE_MAJOR_VERSION}" ]; then
  echo "Installing Node.js ${NODE_MAJOR_VERSION}.x from nodejs.org..."

  node_architecture="$(dpkg --print-architecture)"

  case "${node_architecture}" in
    amd64) node_dist_arch="x64" ;;
    arm64) node_dist_arch="arm64" ;;
    *)
      echo "Unsupported architecture for Node.js install: ${node_architecture}" >&2
      exit 1
      ;;
  esac

  node_work_dir="$(mktemp -d)"
  export GNUPGHOME
  GNUPGHOME="$(mktemp -d)"

  # Two keyservers are tried because keyserver availability is unreliable.
  for node_key in ${NODE_RELEASE_KEYS}; do
    gpg --batch --keyserver hkps://keys.openpgp.org --recv-keys "${node_key}" \
      || gpg --batch --keyserver keyserver.ubuntu.com --recv-keys "${node_key}"
  done

  curl -fsSL \
    "${NODE_DIST_BASE_URL}/SHASUMS256.txt.asc" \
    -o "${node_work_dir}/SHASUMS256.txt.asc"

  # A bad signature makes gpg exit non-zero, which aborts the script.
  gpg --batch --decrypt \
    --output "${node_work_dir}/SHASUMS256.txt" \
    "${node_work_dir}/SHASUMS256.txt.asc"

  gpgconf --kill all
  rm -rf "${GNUPGHOME}"
  unset GNUPGHOME

  node_archive_name="$(
    grep -o "node-v[0-9.]*-linux-${node_dist_arch}\.tar\.xz" \
      "${node_work_dir}/SHASUMS256.txt" \
      | head -n1
  )"

  if [ -z "${node_archive_name}" ]; then
    echo "Could not find a Node.js ${NODE_MAJOR_VERSION}.x archive for linux-${node_dist_arch}." >&2
    exit 1
  fi

  curl -fsSL \
    "${NODE_DIST_BASE_URL}/${node_archive_name}" \
    -o "${node_work_dir}/${node_archive_name}"

  (
    cd "${node_work_dir}"
    grep " ${node_archive_name}$" SHASUMS256.txt | sha256sum -c -
  )

  node_version_dir="${node_archive_name%.tar.xz}"

  install -d -o root -g root -m 0755 "${NODE_INSTALL_ROOT}"
  rm -rf "${NODE_INSTALL_ROOT:?}/${node_version_dir}"
  install -d -o root -g root -m 0755 "${NODE_INSTALL_ROOT}/${node_version_dir}"

  tar \
    -xJf "${node_work_dir}/${node_archive_name}" \
    -C "${NODE_INSTALL_ROOT}/${node_version_dir}" \
    --strip-components=1 \
    --no-same-owner

  rm -rf "${node_work_dir}"

  ln -sfn "${node_version_dir}" "${NODE_INSTALL_ROOT}/current"

  ln -sfn "${NODE_INSTALL_ROOT}/current/bin/node" /usr/bin/node
  ln -sfn "${NODE_INSTALL_ROOT}/current/bin/npm" /usr/bin/npm
  ln -sfn "${NODE_INSTALL_ROOT}/current/bin/npx" /usr/bin/npx
else
  echo "Node.js ${NODE_MAJOR_VERSION}.x is already installed, skipping download."
fi

if [ ! -x /usr/bin/node ]; then
  echo "Expected Node.js executable does not exist: /usr/bin/node" >&2
  exit 1
fi

if [ ! -x /usr/bin/npm ]; then
  echo "Expected npm executable does not exist: /usr/bin/npm" >&2
  exit 1
fi

installed_node_major="$(/usr/bin/node -e 'process.stdout.write(process.versions.node.split(".")[0])')"

if [ "${installed_node_major}" != "${NODE_MAJOR_VERSION}" ]; then
  echo "Unexpected Node.js major version installed." >&2
  echo "Expected: ${NODE_MAJOR_VERSION}" >&2
  echo "Actual:   ${installed_node_major}" >&2
  exit 1
fi

echo "Using Node.js: $(/usr/bin/node --version)"
echo "Using npm: $(/usr/bin/npm --version)"


# --------------------------------------------------------------------
# Caddy
# --------------------------------------------------------------------

CADDY_KEYRING="/usr/share/keyrings/caddy-stable-archive-keyring.gpg"
CADDY_REPOSITORY="/etc/apt/sources.list.d/caddy-stable.list"

# The key and repository file are always re-fetched (not only installed when
# missing) so that a previously cached, now-expired signing key is replaced
# on every run instead of permanently breaking "apt-get update".
echo "Installing Caddy repository key..."

curl -1sLf \
  "https://dl.cloudsmith.io/public/caddy/stable/gpg.key" \
  | gpg --dearmor --yes -o "${CADDY_KEYRING}"

echo "Installing Caddy repository configuration..."

curl -1sLf \
  "https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt" \
  > "${CADDY_REPOSITORY}"

chmod o+r "${CADDY_KEYRING}" "${CADDY_REPOSITORY}"

apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y caddy

if [ ! -x /usr/bin/caddy ]; then
  echo "Caddy was not installed at /usr/bin/caddy." >&2
  exit 1
fi

# The package normally provides the caddy user and group.
if ! id caddy >/dev/null 2>&1; then
  echo "The Caddy package did not create the caddy user." >&2
  exit 1
fi

if ! getent group caddy >/dev/null 2>&1; then
  echo "The Caddy package did not create the caddy group." >&2
  exit 1
fi

# /run is temporary and is recreated after every boot.
# A tmpfiles rule is used so that /run/caddy is created persistently.

cat > /etc/tmpfiles.d/finalgrade-caddy.conf <<'EOF'
d /run/caddy 0700 caddy caddy -
EOF

chown root:root /etc/tmpfiles.d/finalgrade-caddy.conf
chmod 0644 /etc/tmpfiles.d/finalgrade-caddy.conf

systemd-tmpfiles --create /etc/tmpfiles.d/finalgrade-caddy.conf

# Do not chown admin.sock here. It may not exist until Caddy starts,
# and Caddy should create and own the socket itself.

# --------------------------------------------------------------------
# Dev mode stops here: no npm release exists yet to install.
# --------------------------------------------------------------------

if [ "${MODE}" = "dev" ]; then
  echo
  echo "Host prepared for local development (mode: dev)."
  exit 0
fi

# --------------------------------------------------------------------
# Finalgrade directories
# --------------------------------------------------------------------

install -d -o root -g root -m 0755 "${BASE_PATH}"
install -d -o root -g root -m 0755 "${BASE_PATH}/bin"


# --------------------------------------------------------------------
# Finalgrade Agent installation
# --------------------------------------------------------------------

cd "${BASE_PATH}"

# Ensure package.json exists so npm treats BASE_PATH as its own project.
if [ ! -f "${BASE_PATH}/package.json" ]; then
  cat > "${BASE_PATH}/package.json" <<'EOF'
{
  "name": "finalgrade-agent-installation",
  "private": true
}
EOF
fi

chown root:root "${BASE_PATH}/package.json"
chmod 0644 "${BASE_PATH}/package.json"

echo "Installing ${AGENT_PACKAGE}@${AGENT_VERSION}..."

# --no-audit and --no-fund reduce unrelated network operations and output.
# --ignore-scripts prevents package lifecycle scripts from running as root.
# Native dependencies still need their postinstall rebuild steps.

/usr/bin/npm install \
  "${AGENT_PACKAGE}@${AGENT_VERSION}" \
  --omit=dev \
  --ignore-scripts \
  --save-exact \
  --no-audit \
  --no-fund

/usr/bin/npm rebuild \
  better-sqlite3 \
  --prefix "${BASE_PATH}"

# --------------------------------------------------------------------
# Verify installed version and entrypoints
# --------------------------------------------------------------------

installed_version="$(
  /usr/bin/node -e "
    const packageJson = require(
      '${BASE_PATH}/node_modules/@finalgrade/agent/package.json'
    );
    process.stdout.write(packageJson.version);
  "
)"

if [ "${installed_version}" != "${AGENT_VERSION}" ]; then
  echo "Unexpected agent version installed." >&2
  echo "Expected: ${AGENT_VERSION}" >&2
  echo "Actual:   ${installed_version}" >&2
  exit 1
fi

if [ ! -f "${AGENT_ENTRYPOINT}" ]; then
  echo "Agent entrypoint does not exist: ${AGENT_ENTRYPOINT}" >&2
  exit 1
fi

if [ ! -f "${HELPER_ENTRYPOINT}" ]; then
  echo "Helper entrypoint does not exist: ${HELPER_ENTRYPOINT}" >&2
  exit 1
fi

# --------------------------------------------------------------------
# Normalize installation ownership and permissions
# --------------------------------------------------------------------

# Everything below BASE_PATH is trusted program material and must therefore
# be owned by root and not be writable by group or other users.

chown -R root:root "${BASE_PATH}"

find "${BASE_PATH}" -type d -exec chmod 0755 {} \;
find "${BASE_PATH}" -type f -exec chmod 0644 {} \;

# --------------------------------------------------------------------
# Create hardened Agent wrapper
# --------------------------------------------------------------------

cat > "${AGENT_BIN}" <<'EOF'
#!/bin/sh

unset NODE_OPTIONS
unset NODE_PATH
unset NPM_CONFIG_PREFIX
unset npm_config_prefix

export PATH=/usr/bin:/bin
export LANG=C.UTF-8

exec /usr/bin/node \
  /opt/finalgrade/node_modules/@finalgrade/agent/dist/agent.mjs \
  "$@"
EOF

chown root:root "${AGENT_BIN}"
chmod 0755 "${AGENT_BIN}"

# --------------------------------------------------------------------
# Create hardened Privileged Helper wrapper
# --------------------------------------------------------------------

cat > "${HELPER_BIN}" <<'EOF'
#!/bin/sh

unset NODE_OPTIONS
unset NODE_PATH
unset NPM_CONFIG_PREFIX
unset npm_config_prefix

export PATH=/usr/bin:/bin
export LANG=C.UTF-8

exec /usr/bin/node \
  /opt/finalgrade/node_modules/@finalgrade/agent/dist/priv-helper.mjs \
  "$@"
EOF

chown root:root "${HELPER_BIN}"
chmod 0755 "${HELPER_BIN}"

# --------------------------------------------------------------------
# Verify installation ownership and writability
# --------------------------------------------------------------------

unexpected_owner="$(
  find "${BASE_PATH}" \
    \( ! -user root -o ! -group root \) \
    -print \
    -quit
)"

if [ -n "${unexpected_owner}" ]; then
  echo "Installation entry has unexpected ownership:" >&2
  echo "${unexpected_owner}" >&2
  exit 1
fi

writable_entry="$(
  find "${BASE_PATH}" \
    \( -perm -0020 -o -perm -0002 \) \
    -print \
    -quit
)"

if [ -n "${writable_entry}" ]; then
  echo "Installation entry is writable by group or others:" >&2
  echo "${writable_entry}" >&2
  exit 1
fi

# --------------------------------------------------------------------
# System-wide Agent link
# --------------------------------------------------------------------

# -s creates a symbolic link.
# -f replaces an existing link.
# -n avoids following a destination that is itself a symbolic link.

ln -sfn "${AGENT_BIN}" "${SYSTEM_LINK}"
chown -h root:root "${SYSTEM_LINK}"

# --------------------------------------------------------------------
# Sudoers rule for the Privileged Helper
# --------------------------------------------------------------------

temporary_sudoers="$(mktemp)"

printf '%s ALL=(root) NOPASSWD: %s *\n' \
  "${AGENT_USER}" \
  "${HELPER_BIN}" \
  > "${temporary_sudoers}"

chown root:root "${temporary_sudoers}"
chmod 0440 "${temporary_sudoers}"

# Validate before replacing the active sudoers file.
visudo -cf "${temporary_sudoers}"

install \
  -o root \
  -g root \
  -m 0440 \
  "${temporary_sudoers}" \
  "${SUDOERS_FILE}"

rm -f "${temporary_sudoers}"

visudo -cf "${SUDOERS_FILE}"


# --------------------------------------------------------------------
# Provision runtime directories via the Privileged Helper
# --------------------------------------------------------------------

"${AGENT_BIN}" setup

# --------------------------------------------------------------------
# Final checks
# --------------------------------------------------------------------

"${SYSTEM_LINK}" --version

echo
echo "Finalgrade Agent ${installed_version} installed successfully."
echo "Agent command: ${SYSTEM_LINK}"
echo "Installation:  ${BASE_PATH}"
