#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""静态检查一篇 CCC 设计课笔记。

用法:
    python check-note.py <笔记.html>

检查标签是否成对，以及第①段（section.s1）里有没有代码痕迹。
退出码: 0 通过；1 不通过；2 用法错误。
"""
import argparse
import re
import sys

for stream in (sys.stdout, sys.stderr):
    if hasattr(stream, "reconfigure"):
        stream.reconfigure(encoding="utf-8", errors="replace")

TAGS = ("section", "div", "pre", "table", "blockquote")
# 类名调用、注解、<code>。第①段是业务问题，这些不该出现。
CODE_RE = re.compile(r"[A-Z][a-z]+[A-Z][a-zA-Z]*\(|@[A-Z][a-zA-Z]+|<code(?:\s[^>]*)?>")


def strip_noise(html):
    """注释和脚本里的尖括号不参与配对。"""
    html = re.sub(r"<!--.*?-->", "", html, flags=re.S)
    html = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.S | re.I)
    html = re.sub(r"<style\b[^>]*>.*?</style>", "", html, flags=re.S | re.I)
    return html


def main():
    parser = argparse.ArgumentParser(description="检查笔记标签配对，以及第①段是否混入代码")
    parser.add_argument("html", help="笔记 HTML 的路径")
    args = parser.parse_args()

    raw = open(args.html, encoding="utf-8").read()
    doc = strip_noise(raw)
    failed = False

    for tag in TAGS:
        opened = len(re.findall(r"<%s(?:\s[^>]*)?>" % tag, doc, flags=re.I))
        closed = len(re.findall(r"</%s>" % tag, doc, flags=re.I))
        print("%s: 开=%d 闭=%d" % (tag, opened, closed))
        if opened != closed:
            failed = True

    section = re.search(r'<section[^>]*class="s1"[^>]*>(.*?)</section>', doc, flags=re.S)
    if section is None:
        print("FAIL: 找不到 section.s1")
        failed = True
    else:
        hits = CODE_RE.findall(section.group(1))
        print("s1_code_hits: %d" % len(hits))
        if hits:
            print("s1_samples: " + " | ".join(hits[:8]))
            failed = True

    for needle, label in (
        ('id="toc"', "toc"),
        ('id="toc-btn"', "toc-btn"),
        ('class="nav-footer"', "nav-footer"),
    ):
        if needle not in doc:
            print("FAIL: 缺少 " + label)
            failed = True

    if failed:
        print("FAIL")
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
