#!/usr/bin/env bash
# Install the wechat-miniprogram skill into your DeepSeek Harness skills directory.
# 把 wechat-miniprogram 技能安装到你的 DeepSeek Harness 技能目录。
#
# Usage / 用法:
#   bash scripts/install.sh            # install to ~/.dsh/skills/wechat-miniprogram
#   bash scripts/install.sh --force    # overwrite an existing installation
#   bash scripts/install.sh --target /path/to/skills/wechat-miniprogram
set -euo pipefail

force=0
target="${HOME}/.dsh/skills/wechat-miniprogram"

while [ $# -gt 0 ]; do
  case "$1" in
    --force|-f) force=1; shift ;;
    --target|-t) target="$2"; shift 2 ;;
    -h|--help)
      sed -n '2,9p' "$0"
      exit 0
      ;;
    *) echo "Unknown argument: $1" >&2; exit 2 ;;
  esac
done

source_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [ ! -f "$source_dir/SKILL.md" ]; then
  echo "error: SKILL.md not found in $source_dir — run this script from a checkout of the repository." >&2
  exit 1
fi

if [ -d "$target" ] && [ -n "$(ls -A "$target" 2>/dev/null)" ] && [ "$force" -ne 1 ]; then
  echo "error: destination already exists and is not empty: $target (use --force to overwrite)" >&2
  exit 1
fi

echo "Installing skill to: $target"
mkdir -p "$target"

# Copy everything except .git and node_modules. / 复制除 .git、node_modules 外的全部内容。
tar -C "$source_dir" --exclude='.git' --exclude='node_modules' -cf - . | tar -C "$target" -xf -

echo "Done. Open a new DSH session and ask the agent to use the wechat-miniprogram skill."
echo "完成。请打开新的 DSH 会话，让智能体使用 wechat-miniprogram 技能。"
