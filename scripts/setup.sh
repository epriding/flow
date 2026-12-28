#!/usr/bin/env bash
# Sets up Claude Code on this machine with p-stack, this copy of Flow, and the
# Flow playbook in ~/.agents/playbooks/. Works on macOS and Linux. Safe to rerun.
set -euo pipefail

repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)
reviewed_pstack=1.0.3 # the p-stack version Flow was last checked against

source_playbook=$repo/playbooks/flow.md
playbook_dir=$HOME/.agents/playbooks
playbook=$playbook_dir/flow.md
# A copy of what this script last installed, so a later run can tell the
# owner's edits from an older version. p-stack only reads files ending in .md.
installed_copy=$playbook_dir/.flow.md.installed

say() { printf '%s\n' "$*"; }
die() { printf 'setup: %s\n' "$*" >&2; exit 1; }

for tool in claude git node; do
  command -v "$tool" >/dev/null 2>&1 || die "'$tool' is not installed or not on your PATH. Install it and run this again."
done

# Prints one field of an installed plugin, or nothing.
plugin_field() {
  claude plugin list --json | node -e '
    const [id, field] = process.argv.slice(1);
    const plugin = JSON.parse(require("fs").readFileSync(0, "utf8")).find((p) => p.id === id && p.scope === "user");
    process.stdout.write(plugin?.[field] ?? "");
  ' "$1" "$2"
}

install_plugin() { # <plugin> <marketplace> <marketplace source>
  claude plugin marketplace add "$3"
  claude plugin marketplace update "$2"
  claude plugin install "$1@$2"
  claude plugin update "$1@$2"
}

say "1/3 p-stack"
install_plugin pstack pstack-claude michael-denyer/pstack-claude
pstack_dir=$(plugin_field pstack@pstack-claude installPath)
pstack_version=$(plugin_field pstack@pstack-claude version)
[ -n "$pstack_dir" ] || die "p-stack did not install. See the messages above."

say ""
say "2/3 Flow"
install_plugin flow flow "$repo"
flow_version=$(plugin_field flow@flow version)
[ -n "$flow_version" ] || die "Flow did not install. See the messages above."

say ""
say "3/3 Playbook"
mkdir -p "$playbook_dir"
kept_edits=false
if [ ! -e "$playbook" ] && [ ! -L "$playbook" ]; then
  cp "$source_playbook" "$playbook"
  cp "$source_playbook" "$installed_copy"
  say "Installed $playbook"
elif cmp -s "$source_playbook" "$playbook"; then
  cp "$source_playbook" "$installed_copy"
  say "Already up to date: $playbook"
elif [ ! -L "$playbook" ] && cmp -s "$installed_copy" "$playbook"; then
  cp "$source_playbook" "$playbook"
  cp "$source_playbook" "$installed_copy"
  say "Updated $playbook"
else
  kept_edits=true
  say "KEPT YOUR VERSION of $playbook. It has edits this script didn't make, so nothing was overwritten."
  say "  See the differences:  diff \"$playbook\" \"$source_playbook\""
  say "  To take the new one:  move your file somewhere else and run this again."
fi

# p-stack's own check that the playbook still fits its steps.
(cd "$HOME" && node "$pstack_dir/skills/poteto-mode/scripts/check-playbooks.mjs") \
  || die "a playbook in $playbook_dir does not fit p-stack $pstack_version. Fix the lines above before relying on it."

say ""
say "Done. p-stack $pstack_version and Flow $flow_version are installed. Restart Claude Code to use them."
if [ "$pstack_version" != "$reviewed_pstack" ]; then
  say "Note: Flow was last checked against p-stack $reviewed_pstack."
fi
if [ "$kept_edits" = true ]; then
  say "Note: your edited playbook was kept, so it may be missing changes from this version."
fi
say "Claude Code loads Flow from $repo. Keep that folder. To update, run 'git pull' there and run this again."
