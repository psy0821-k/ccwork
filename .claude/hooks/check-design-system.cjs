#!/usr/bin/env node
/**
 * Claude Code PostToolUse 훅: Edit/Write 직후 docs/design-system/의
 * ClearFocus Protocol 규칙 중 정적으로 검사 가능한 항목을 확인한다.
 * 위반 시 decision:block으로 Claude에게 되돌려 같은 턴에서 스스로 고치게 한다.
 * (파일 쓰기 자체를 되돌리지는 못한다 — PostToolUse는 실행 이후에 발동한다.)
 */
const fs = require('fs');
const path = require('path');

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf-8');
  } catch {
    return '';
  }
}

function main() {
  let payload;
  try {
    payload = JSON.parse(readStdin() || '{}');
  } catch {
    return; // 입력을 파싱할 수 없으면 조용히 통과시킨다 (fail open)
  }

  const filePath = payload?.tool_input?.file_path;
  if (!filePath) return;

  const ext = path.extname(filePath);
  if (ext !== '.tsx' && ext !== '.css') return;

  let content;
  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch {
    return; // 파일이 없어졌거나 읽을 수 없으면 통과
  }

  const normalizedPath = filePath.replace(/\\/g, '/');
  const isTokenSource = normalizedPath.endsWith('src/index.css');

  const lines = content.split('\n');
  const violations = [];

  const shadowRe = /\bbox-shadow\s*:|(?<![\w-])(?:shadow|drop-shadow)(-[a-zA-Z0-9]+)?\b/;
  const thinWeightRe =
    /\bfont-(thin|extralight|light)\b|font-weight\s*:\s*(100|200|300|lighter)\b/;
  const arbitraryHexRe = /\[#[0-9a-fA-F]{3,8}\]/; // Tailwind arbitrary value, e.g. bg-[#123456]
  const rawHexRe = /#[0-9a-fA-F]{3,8}\b/;

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;

    if (shadowRe.test(line)) {
      violations.push(
        `${lineNo}행: box-shadow/그림자 유틸리티 사용 감지 — elevation은 solid border 기반 구조적 계층으로 표현할 것 (docs/design-system/elevation-shape.md)`,
      );
    }

    if (thinWeightRe.test(line)) {
      violations.push(
        `${lineNo}행: font-weight 400 미만(thin/extralight/light) 사용 감지 — 폰트 굵기는 400 이상만 허용 (docs/design-system/typography.md)`,
      );
    }

    if (!isTokenSource) {
      if (arbitraryHexRe.test(line) || (ext === '.css' && rawHexRe.test(line))) {
        violations.push(
          `${lineNo}행: 팔레트에 없는 임의 hex 색상 사용 감지 — 시맨틱 컬러 토큰을 사용할 것 (docs/design-system/colors.md)`,
        );
      }
    }
  });

  if (violations.length === 0) return;

  const reason = [
    `${filePath} 이 ClearFocus Protocol 디자인 시스템 규칙을 위반했습니다:`,
    ...violations.map((v) => `- ${v}`),
    '',
    '위 항목을 docs/design-system/의 관련 문서를 참고해 시맨틱 토큰/solid border/font-weight>=400 기준으로 다시 고쳐주세요.',
  ].join('\n');

  process.stdout.write(JSON.stringify({ decision: 'block', reason }));
}

main();
