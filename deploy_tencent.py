#!/usr/bin/env python3
import os
import re
import sys
from pathlib import Path

import pexpect


ROOT = Path(__file__).resolve().parent
INFO_FILE = ROOT / "腾讯云"
ARCHIVE = ROOT / "math-tutor-dist.tgz"
REMOTE_SCRIPT = ROOT / "deploy_remote.sh"
KEY_FILE = ROOT / ".deepseek_key"  # 本地保存的 DeepSeek API key,部署时上传到服务器


def read_info():
    text = INFO_FILE.read_text(encoding="utf-8")
    def pick(label):
        match = re.search(rf"{label}\s*[:：]\s*(.+)", text)
        if not match:
            raise RuntimeError(f"missing {label} in {INFO_FILE}")
        return match.group(1).strip()

    return {
        "host": pick("服务器公网 IP"),
        "user": pick("SSH 用户名"),
        "password": pick("认证方式"),
    }


def run_interactive(command, password, timeout=120):
    child = pexpect.spawn(command, cwd=str(ROOT), encoding="utf-8", timeout=timeout)
    child.logfile_read = sys.stdout
    while True:
        index = child.expect([
            r"(?i)are you sure you want to continue connecting",
            r"(?i)password:",
            pexpect.EOF,
            pexpect.TIMEOUT,
        ])
        if index == 0:
            child.sendline("yes")
        elif index == 1:
            child.sendline(password)
        elif index == 2:
            child.close()
            if child.exitstatus not in (0, None):
                raise RuntimeError(f"command failed: {command}")
            return
        else:
            child.close(force=True)
            raise RuntimeError(f"command timed out: {command}")


def main():
    info = read_info()
    target = f"{info['user']}@{info['host']}"
    ssh_opts = "-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/tmp/math_tutor_known_hosts"

    print("Uploading build archive...")
    run_interactive(
        f"scp {ssh_opts} {ARCHIVE} {target}:/tmp/math-tutor-dist.tgz",
        info["password"],
    )

    print("Uploading remote deployment script...")
    run_interactive(
        f"scp {ssh_opts} {REMOTE_SCRIPT} {target}:/tmp/deploy_math_tutor.sh",
        info["password"],
    )

    # 如果本地存了 DeepSeek API key,也上传(部署脚本会自动写入 /etc/math-tutor.env)
    if KEY_FILE.exists() and KEY_FILE.stat().st_size > 0:
        print("Uploading DeepSeek API key...")
        run_interactive(
            f"scp {ssh_opts} {KEY_FILE} {target}:/tmp/deepseek_key",
            info["password"],
        )

    remote_command = "bash /tmp/deploy_math_tutor.sh"
    if info["user"] != "root":
        remote_command = f"sudo {remote_command}"

    print("Running remote deployment...")
    run_interactive(
        f"ssh {ssh_opts} {target} '{remote_command}'",
        info["password"],
        timeout=300,
    )

    print(f"Done: http://{info['host']}/")


if __name__ == "__main__":
    main()
