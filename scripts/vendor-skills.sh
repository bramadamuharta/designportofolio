#!/usr/bin/env bash
# Vendor superpowers and vercel-react-best-practices into .claude/skills/.
# Usage: vendor-skills.sh <repo-root> <work-dir>
set -euo pipefail
ROOT=$1; WORK=$2
SP_SHA=22f0b463e7a5e579904dd6211a520321035526f7
VR_SHA=5a37a6329fbad3666c3207392a6a7c0110e92efb
TODAY=2026-12-03
mkdir -p "$WORK"; cd "$WORK"

fetch() { # url sha dir
  rm -rf "$3"; mkdir "$3"; git -C "$3" init -q
  git -C "$3" fetch -q --depth 1 "$1" "$2"; git -C "$3" checkout -q FETCH_HEAD
}
fetch https://github.com/obra/superpowers.git "$SP_SHA" sp
fetch https://github.com/vercel-labs/agent-skills.git "$VR_SHA" vr

SK="$ROOT/.claude/skills"
for d in sp/skills/*/; do
  n=$(basename "$d"); dest="$SK/$n"
  rm -rf "$dest"; cp -R "$d" "$dest"; cp sp/LICENSE "$dest/LICENSE"
  cat > "$dest/VENDORED.md" <<EOF
# Vendored skill: provenance

Part of **superpowers** by Jesse Vincent (\`obra\`), vendored as a project skill.

| | |
|---|---|
| Upstream | https://github.com/obra/superpowers |
| Commit | \`$SP_SHA\` |
| Source path upstream | \`skills/$n/\` |
| Vendored on | $TODAY |
| Licence | MIT, see \`LICENSE\` in this folder |

Upstream calls its skills \`superpowers:<name>\`; here each is the plain \`<name>\`
(\`superpowers:writing-plans\` is \`writing-plans\`). Where a skill and \`CLAUDE.md\`
disagree, \`CLAUDE.md\` wins (see its "Working process" section).

Update every superpowers skill together with \`scripts/vendor-skills.sh\` after
raising its commit hash, and review the upstream diff first: a skill is
instructions an agent will follow.
EOF
done

dest="$SK/vercel-react-best-practices"
rm -rf "$dest"; cp -R vr/skills/react-best-practices "$dest"
cat > "$dest/VENDORED.md" <<EOF
# Vendored skill: provenance

**react-best-practices** by Vercel Engineering, vendored as a project skill.

| | |
|---|---|
| Upstream | https://github.com/vercel-labs/agent-skills |
| Commit | \`$VR_SHA\` |
| Source path upstream | \`skills/react-best-practices/\` |
| Vendored on | $TODAY |
| Licence | MIT, as declared in \`SKILL.md\` |

This site is a client-only Vite SPA: the \`server-*\` rules and anything about
Next.js server components, API routes or hydration do not apply. See the
"Working process" section of \`CLAUDE.md\`.

Update with \`scripts/vendor-skills.sh\` after raising its commit hash.
EOF
echo "vendored: $(ls "$SK" | tr '\n' ' ')"
