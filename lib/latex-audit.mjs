import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DISPLAY_ENVS = new Set([
  'equation', 'equation*',
  'align', 'align*',
  'alignat', 'alignat*',
  'gather', 'gather*',
  'multline', 'multline*',
  'flalign', 'flalign*',
  'eqnarray', 'eqnarray*',
  'displaymath'
]);

const NUMBERED_ENVS = new Set([
  'equation', 'align', 'alignat', 'gather', 'multline', 'flalign', 'eqnarray'
]);

const LINEBREAK_ENVS = new Set([
  'align', 'align*', 'alignat', 'alignat*',
  'gather', 'gather*', 'multline', 'multline*',
  'flalign', 'flalign*', 'eqnarray', 'eqnarray*',
  'split', 'aligned'
]);

const LATEX_NON_SYMBOLS = new Set([
  'begin', 'end', 'frac', 'dfrac', 'tfrac', 'sqrt', 'sum', 'prod', 'int', 'iint', 'iiint', 'oint',
  'lim', 'sup', 'inf', 'max', 'min', 'arg', 'det', 'dim', 'ker', 'hom', 'deg', 'gcd',
  'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'arcsin', 'arccos', 'arctan',
  'sinh', 'cosh', 'tanh', 'exp', 'ln', 'log', 'lg', 'Re', 'Im', 'Tr', 'tr',
  'left', 'right', 'middle', 'big', 'Big', 'bigg', 'Bigg', 'bigl', 'bigr', 'Bigl', 'Bigr',
  'text', 'textrm', 'textit', 'textbf', 'mathrm', 'mathbf', 'mathit', 'mathcal', 'mathbb', 'mathfrak',
  'mathsf', 'mathtt', 'boldsymbol', 'bm', 'vec', 'hat', 'bar', 'tilde', 'dot', 'ddot', 'overline', 'underline',
  'operatorname', 'label', 'ref', 'eqref', 'tag', 'nonumber', 'notag', 'cite',
  'quad', 'qquad', 'hspace', 'vspace', 'phantom', 'displaystyle', 'textstyle',
  'partial', 'nabla', 'infty', 'hbar', 'ell', 'dagger', 'times', 'cdot', 'cdots', 'ldots', 'vdots', 'ddots',
  'pm', 'mp', 'leq', 'geq', 'neq', 'approx', 'equiv', 'sim', 'simeq', 'propto', 'll', 'gg',
  'in', 'notin', 'subset', 'subseteq', 'forall', 'exists', 'to', 'mapsto', 'rightarrow', 'leftarrow',
  'Rightarrow', 'Leftarrow', 'leftrightarrow', 'Leftrightarrow', 'langle', 'rangle', 'lvert', 'rvert', 'lVert', 'rVert',
  'lfloor', 'rfloor', 'lceil', 'rceil', 'mid', 'parallel', 'perp', 'prime', 'circ', 'bullet',
  'ast', 'star', 'oplus', 'otimes', 'wedge', 'vee', 'cup', 'cap', 'setminus', 'emptyset',
  'color', 'textcolor', 'boxed', 'substack', 'limits', 'nolimits', 'overbrace', 'underbrace'
]);

const GREEK_SYMBOLS = new Set([
  'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon', 'zeta', 'eta', 'theta', 'vartheta',
  'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'pi', 'varpi', 'rho', 'varrho', 'sigma', 'varsigma',
  'tau', 'upsilon', 'phi', 'varphi', 'chi', 'psi', 'omega',
  'Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma', 'Upsilon', 'Phi', 'Psi', 'Omega'
]);

const MULTI_WORD_ROMAN_SUBS = new Set([
  'eff', 'tot', 'total', 'max', 'min', 'crit', 'int', 'ext', 'rel', 'sep', 'avg', 'rms',
  'chiral', 'topo', 'triv', 'edge', 'bulk', 'eq', 'net', 'kin', 'pot', 'th', 'lab', 'com',
  'init', 'final', 'ref', 'inc', 'trans', 'rad', 'opt', 'sys', 'env', 'bath', 'crit', 'fermi'
]);

function stripLatexComments(raw) {
  const lines = String(raw || '').replace(/\r\n?/g, '\n').split('\n');
  return lines.map((line) => {
    for (let i = 0; i < line.length; i += 1) {
      if (line[i] === '%') {
        let backslashes = 0;
        for (let j = i - 1; j >= 0 && line[j] === '\\'; j -= 1) {
          backslashes += 1;
        }
        if (backslashes % 2 === 0) {
          return line.slice(0, i);
        }
      }
    }
    return line;
  }).join('\n');
}

function skipBalancedBraces(str, openIdx) {
  if (str[openIdx] !== '{') return openIdx;
  let depth = 0;
  for (let i = openIdx; i < str.length; i += 1) {
    if (str[i] === '\\') {
      i += 1;
      continue;
    }
    if (str[i] === '{') depth += 1;
    else if (str[i] === '}') {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return str.length;
}

function scanMathStructure(text) {
  const issues = [];
  const displayBlocks = [];
  const inlineBlocks = [];
  const proseSegments = [];

  const envStack = [];
  let activeDelim = null; // { type: '$'|'$$'|'\\('|'\\[', start, line, contentStart }
  let activeDisplayEnv = null; // { env, start, line, contentStart, outerStart }
  let widetextDepth = 0;
  let proseCursor = 0;

  let line = 1;
  let i = 0;

  const isInMath = () => Boolean(activeDelim || activeDisplayEnv);

  while (i < text.length) {
    const ch = text[i];

    if (ch === '\n') {
      line += 1;
      i += 1;
      continue;
    }

    // Handle commands and escaped tokens
    if (ch === '\\') {
      const next = text[i + 1];
      if (!next) {
        i += 1;
        continue;
      }
      // Line break \\ or escaped punctuation
      if (next === '\\' || '$%{}&_#'.includes(next)) {
        i += 2;
        continue;
      }

      // \( and \)
      if (next === '(') {
        if (isInMath()) {
          issues.push(`Line ${line}: Nested \\( inside already open math mode`);
        } else {
          proseSegments.push(text.slice(proseCursor, i));
          activeDelim = { type: '\\(', line, contentStart: i + 2 };
        }
        i += 2;
        continue;
      }
      if (next === ')') {
        if (activeDelim && activeDelim.type === '\\(') {
          inlineBlocks.push({
            kind: 'inline',
            delim: '\\(...\\)',
            line: activeDelim.line,
            content: text.slice(activeDelim.contentStart, i)
          });
          activeDelim = null;
          proseCursor = i + 2;
        } else {
          issues.push(`Line ${line}: Unmatched \\) closing delimiter`);
        }
        i += 2;
        continue;
      }

      // \[ and \]
      if (next === '[') {
        if (isInMath()) {
          issues.push(`Line ${line}: Nested \\[ inside already open math mode`);
        } else {
          proseSegments.push(text.slice(proseCursor, i));
          activeDelim = { type: '\\[', line, contentStart: i + 2 };
        }
        i += 2;
        continue;
      }
      if (next === ']') {
        if (activeDelim && activeDelim.type === '\\[') {
          displayBlocks.push({
            kind: 'display',
            env: null,
            delim: '\\[...\\]',
            numbered: false,
            line: activeDelim.line,
            inWidetext: widetextDepth > 0,
            content: text.slice(activeDelim.contentStart, i)
          });
          activeDelim = null;
          proseCursor = i + 2;
        } else {
          issues.push(`Line ${line}: Unmatched \\] closing delimiter`);
        }
        i += 2;
        continue;
      }

      // Skip \text{...}, \mbox{...}, \hbox{...} inside math mode so inline $...$ inside text doesn't collide
      const textCmdMatch = text.slice(i).match(/^\\(text|textrm|textbf|textit|mbox|hbox)\s*\{/);
      if (textCmdMatch && isInMath()) {
        const braceStart = i + textCmdMatch[0].length - 1;
        const after = skipBalancedBraces(text, braceStart);
        for (let k = i; k < after; k += 1) {
          if (text[k] === '\n') line += 1;
        }
        i = after;
        continue;
      }

      // \begin{env}
      const beginMatch = text.slice(i).match(/^\\begin\{([a-zA-Z0-9*_-]+)\}/);
      if (beginMatch) {
        const env = beginMatch[1];
        envStack.push({ env, line });
        if (env === 'widetext') widetextDepth += 1;
        if (DISPLAY_ENVS.has(env)) {
          if (activeDelim) {
            issues.push(`Line ${line}: \\begin{${env}} opened inside ${activeDelim.type}`);
          } else if (activeDisplayEnv) {
            issues.push(`Line ${line}: Nested display environment \\begin{${env}} inside \\begin{${activeDisplayEnv.env}}`);
          } else {
            proseSegments.push(text.slice(proseCursor, i));
            activeDisplayEnv = {
              env,
              line,
              contentStart: i + beginMatch[0].length
            };
          }
        }
        i += beginMatch[0].length;
        continue;
      }

      // \end{env}
      const endMatch = text.slice(i).match(/^\\end\{([a-zA-Z0-9*_-]+)\}/);
      if (endMatch) {
        const env = endMatch[1];
        if (envStack.length === 0) {
          issues.push(`Line ${line}: Unexpected \\end{${env}} with no matching \\begin`);
        } else {
          const top = envStack.pop();
          if (top.env !== env) {
            issues.push(`Line ${line}: Mismatched \\begin{${top.env}} (line ${top.line}) closed by \\end{${env}}`);
          }
        }
        if (env === 'widetext' && widetextDepth > 0) widetextDepth -= 1;
        if (activeDisplayEnv && activeDisplayEnv.env === env) {
          displayBlocks.push({
            kind: 'display',
            env,
            delim: `\\begin{${env}}`,
            numbered: NUMBERED_ENVS.has(env),
            line: activeDisplayEnv.line,
            inWidetext: widetextDepth > 0,
            content: text.slice(activeDisplayEnv.contentStart, i)
          });
          activeDisplayEnv = null;
          proseCursor = i + endMatch[0].length;
        }
        i += endMatch[0].length;
        continue;
      }

      i += 1;
      continue;
    }

    // Handle $ and $$
    if (ch === '$') {
      const isDouble = text[i + 1] === '$';
      if (activeDisplayEnv) {
        issues.push(`Line ${line}: Unexpected ${isDouble ? '$$' : '$'} inside \\begin{${activeDisplayEnv.env}}`);
        i += isDouble ? 2 : 1;
        continue;
      }
      if (isDouble) {
        if (activeDelim && activeDelim.type === '$$') {
          displayBlocks.push({
            kind: 'display',
            env: null,
            delim: '$$...$$',
            numbered: false,
            line: activeDelim.line,
            inWidetext: widetextDepth > 0,
            content: text.slice(activeDelim.contentStart, i)
          });
          activeDelim = null;
          proseCursor = i + 2;
        } else if (activeDelim) {
          issues.push(`Line ${line}: $$ collides with unclosed ${activeDelim.type} from line ${activeDelim.line}`);
        } else {
          proseSegments.push(text.slice(proseCursor, i));
          activeDelim = { type: '$$', line, contentStart: i + 2 };
        }
        i += 2;
        continue;
      } else {
        if (activeDelim && activeDelim.type === '$') {
          inlineBlocks.push({
            kind: 'inline',
            delim: '$...$',
            line: activeDelim.line,
            content: text.slice(activeDelim.contentStart, i)
          });
          activeDelim = null;
          proseCursor = i + 1;
        } else if (activeDelim) {
          issues.push(`Line ${line}: Single $ collides with open ${activeDelim.type} from line ${activeDelim.line}`);
        } else {
          proseSegments.push(text.slice(proseCursor, i));
          activeDelim = { type: '$', line, contentStart: i + 1 };
        }
        i += 1;
        continue;
      }
    }

    i += 1;
  }

  if (proseCursor < text.length && !isInMath()) {
    proseSegments.push(text.slice(proseCursor));
  }
  if (activeDelim) {
    issues.push(`Line ${activeDelim.line}: Unclosed math delimiter ${activeDelim.type}`);
  }
  while (envStack.length > 0) {
    const unclosed = envStack.pop();
    issues.push(`Line ${unclosed.line}: Unclosed \\begin{${unclosed.env}} environment`);
  }

  return {
    issues,
    displayBlocks,
    inlineBlocks,
    allMathBlocks: [...displayBlocks, ...inlineBlocks],
    proseText: proseSegments.join(' ')
  };
}

function stripTextWrappersForMathScan(expr) {
  return String(expr || '')
    .replace(/\\(?:label|tag|ref|eqref|cite)\{[^{}]*\}/g, ' ')
    .replace(/\\(?:text|textrm|textbf|textit|mbox|hbox)\{[^{}]*\}/g, ' ')
    .replace(/\\(?:begin|end)\{[^{}]*\}/g, ' ');
}

function extractBalancedBraceGroup(str, openIdx) {
  if (str[openIdx] !== '{') return null;
  const endIdx = skipBalancedBraces(str, openIdx);
  return {
    inner: str.slice(openIdx + 1, endIdx - 1),
    nextIndex: endIdx
  };
}

function countMathTokens(expr) {
  const cleaned = stripTextWrappersForMathScan(expr)
    .replace(/\\(?:nonumber|notag)\b/g, ' ')
    .trim();
  if (!cleaned) return 0;
  const matches = cleaned.match(/\\[a-zA-Z]+|[A-Za-z0-9]+|[=+\-*/<>|()[\],.;:^_]/g);
  return matches ? matches.length : 0;
}

function findMaxFractionNumeratorTokens(expr) {
  let maxNum = 0;
  const cleaned = stripTextWrappersForMathScan(expr);
  let idx = 0;
  while (idx < cleaned.length) {
    const fracMatch = cleaned.slice(idx).match(/\\(?:d|t)?frac\s*\{/);
    if (!fracMatch) break;
    const braceStart = idx + fracMatch.index + fracMatch[0].length - 1;
    const numGroup = extractBalancedBraceGroup(cleaned, braceStart);
    if (!numGroup) break;
    const tok = countMathTokens(numGroup.inner);
    if (tok > maxNum) maxNum = tok;
    idx = braceStart + 1;
  }
  return maxNum;
}

function splitTopLevelRows(content) {
  const rows = [];
  let innerEnvDepth = 0;
  let currentStart = 0;
  let i = 0;
  while (i < content.length) {
    if (content[i] === '\\') {
      const beginInner = content.slice(i).match(/^\\begin\{([a-zA-Z0-9*_-]+)\}/);
      if (beginInner) {
        if (!['split', 'aligned', 'align', 'align*', 'gather', 'gather*'].includes(beginInner[1])) {
          innerEnvDepth += 1;
        }
        i += beginInner[0].length;
        continue;
      }
      const endInner = content.slice(i).match(/^\\end\{([a-zA-Z0-9*_-]+)\}/);
      if (endInner) {
        if (!['split', 'aligned', 'align', 'align*', 'gather', 'gather*'].includes(endInner[1]) && innerEnvDepth > 0) {
          innerEnvDepth -= 1;
        }
        i += endInner[0].length;
        continue;
      }
      if (content[i + 1] === '\\' && innerEnvDepth === 0) {
        rows.push(content.slice(currentStart, i));
        i += 2;
        if (content[i] === '[') {
          const closeBracket = content.indexOf(']', i);
          if (closeBracket !== -1 && closeBracket - i < 16) i = closeBracket + 1;
        }
        currentStart = i;
        continue;
      }
    }
    i += 1;
  }
  rows.push(content.slice(currentStart));
  return rows.map((r) => r.trim()).filter(Boolean);
}

function analyzeSymbolsAndSubscripts(scan, rawStripped) {
  const symbolMap = new Map();
  const subscriptVariants = new Map(); // base::key -> Map(style:normKey -> rawForm)
  const wrapperStylesUsed = new Set();
  const bareMultiSubs = [];
  const greekVariantsUsed = {
    phi: new Set(),
    epsilon: new Set(),
    theta: new Set(),
    rho: new Set(),
    kappa: new Set()
  };

  const harvestTokensFromExpr = (rawContent) => {
    const tokens = [];
    const s = String(rawContent || '')
      .replace(/\\(?:label|tag|ref|eqref|cite|text|textrm|textbf|textit|mbox|hbox|begin|end)\{[^{}]*\}/g, ' ')
      .replace(/\\(?:mathrm|operatorname)\{d\}/g, ' ');
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === '\\') {
        const m = s.slice(i + 1).match(/^[a-zA-Z]+/);
        if (m) {
          const cmd = m[0];
          i += 1 + cmd.length;
          if (GREEK_SYMBOLS.has(cmd)) {
            tokens.push(`\\${cmd}`);
          } else if (cmd === 'mathbf' || cmd === 'vec' || cmd === 'bm' || cmd === 'boldsymbol') {
            while (i < s.length && /\s/.test(s[i])) i += 1;
            if (s[i] === '{') {
              const endIdx = skipBalancedBraces(s, i);
              const inner = s.slice(i + 1, endIdx - 1).trim();
              if (/^[A-Za-z]$/.test(inner)) tokens.push(inner);
              else if (/^\\[a-zA-Z]+$/.test(inner) && GREEK_SYMBOLS.has(inner.slice(1))) tokens.push(inner);
              i = endIdx;
            }
          }
          continue;
        }
        i += 2;
        continue;
      }
      if (/[A-Za-z]/.test(ch)) {
        tokens.push(ch);
      }
      i += 1;
    }
    return tokens;
  };

  const inlineDefinedTokens = new Set();
  for (const blk of scan.inlineBlocks) {
    for (const tok of harvestTokensFromExpr(blk.content)) {
      inlineDefinedTokens.add(tok);
    }
  }

  const lhsDefinedTokens = new Set();
  for (const blk of scan.displayBlocks) {
    const rows = splitTopLevelRows(blk.content);
    for (const row of rows) {
      const eqIdx = row.indexOf('=');
      if (eqIdx > 0) {
        for (const tok of harvestTokensFromExpr(row.slice(0, eqIdx))) {
          lhsDefinedTokens.add(tok);
        }
      }
    }
  }

  const recordSymbol = (sym, form) => {
    if (!symbolMap.has(sym)) {
      symbolMap.set(sym, {
        symbol: sym,
        count: 0,
        forms: new Set(),
        defined: inlineDefinedTokens.has(sym) || lhsDefinedTokens.has(sym)
      });
    }
    const entry = symbolMap.get(sym);
    entry.count += 1;
    if (form) entry.forms.add(form);
  };

  const readSubscriptAt = (s, idx) => {
    let p = idx;
    while (p < s.length && /\s/.test(s[p])) p += 1;
    if (s[p] !== '_') return null;
    p += 1;
    while (p < s.length && /\s/.test(s[p])) p += 1;
    if (p >= s.length) return null;
    if (s[p] === '{') {
      const endIdx = skipBalancedBraces(s, p);
      return {
        rawSub: s.slice(p, endIdx),
        inner: s.slice(p + 1, endIdx - 1).trim(),
        nextIdx: endIdx
      };
    }
    const cmdM = s.slice(p).match(/^\\[a-zA-Z]+/);
    if (cmdM) {
      return {
        rawSub: cmdM[0],
        inner: cmdM[0],
        nextIdx: p + cmdM[0].length
      };
    }
    return {
      rawSub: s[p],
      inner: s[p],
      nextIdx: p + 1
    };
  };

  for (const blk of scan.allMathBlocks) {
    const s = blk.content
      .replace(/\\(?:label|tag|ref|eqref|cite|begin|end)\{[^{}]*\}/g, ' ')
      .replace(/\\(?:text|textrm|textbf|textit|mbox|hbox)\{[^{}]*\}/g, ' ')
      .replace(/\\(?:mathrm|operatorname)\{d\}\s*/g, ' ');

    if (/\\phi\b/.test(s)) greekVariantsUsed.phi.add('\\phi');
    if (/\\varphi\b/.test(s)) greekVariantsUsed.phi.add('\\varphi');
    if (/\\epsilon\b/.test(s)) greekVariantsUsed.epsilon.add('\\epsilon');
    if (/\\varepsilon\b/.test(s)) greekVariantsUsed.epsilon.add('\\varepsilon');
    if (/\\theta\b/.test(s)) greekVariantsUsed.theta.add('\\theta');
    if (/\\vartheta\b/.test(s)) greekVariantsUsed.theta.add('\\vartheta');
    if (/\\rho\b/.test(s)) greekVariantsUsed.rho.add('\\rho');
    if (/\\varrho\b/.test(s)) greekVariantsUsed.rho.add('\\varrho');

    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      let baseSym = null;

      if (ch === '\\') {
        const m = s.slice(i + 1).match(/^[a-zA-Z]+/);
        if (m) {
          const cmd = m[0];
          i += 1 + cmd.length;
          if (GREEK_SYMBOLS.has(cmd)) {
            baseSym = `\\${cmd}`;
          } else if (cmd === 'mathbf' || cmd === 'vec' || cmd === 'bm' || cmd === 'boldsymbol') {
            while (i < s.length && /\s/.test(s[i])) i += 1;
            if (s[i] === '{') {
              const endIdx = skipBalancedBraces(s, i);
              const inner = s.slice(i + 1, endIdx - 1).trim();
              if (/^[A-Za-z]$/.test(inner)) baseSym = inner;
              else if (/^\\[a-zA-Z]+$/.test(inner) && GREEK_SYMBOLS.has(inner.slice(1))) baseSym = inner;
              i = endIdx;
            }
          } else if (cmd === 'mathrm' || cmd === 'operatorname') {
            while (i < s.length && /\s/.test(s[i])) i += 1;
            if (s[i] === '{') {
              i = skipBalancedBraces(s, i);
            }
          }
          if (!baseSym) continue;
        } else {
          i += 2;
          continue;
        }
      } else if (/[A-Za-z]/.test(ch)) {
        baseSym = ch;
        i += 1;
      } else {
        i += 1;
        continue;
      }

      const sub = readSubscriptAt(s, i);
      if (sub) {
        i = sub.nextIdx;
        const { rawSub, inner } = sub;
        let style = 'plain';
        let normKey = inner;
        const rmMatch = inner.match(/^\\mathrm\{([^{}]+)\}$/);
        const txtMatch = inner.match(/^\\text(?:rm)?\{([^{}]+)\}$/);

        if (rmMatch) {
          style = 'mathrm';
          normKey = rmMatch[1].trim();
          if (normKey.length >= 2) wrapperStylesUsed.add('mathrm');
        } else if (txtMatch) {
          style = 'text';
          normKey = txtMatch[1].trim();
          if (normKey.length >= 2) wrapperStylesUsed.add('text');
        } else if (/^[a-zA-Z]{2,}$/.test(inner)) {
          style = 'italic_word';
          if (MULTI_WORD_ROMAN_SUBS.has(inner.toLowerCase()) || inner.length >= 3) {
            bareMultiSubs.push(`${baseSym}_{${inner}}`);
          }
        } else {
          style = rawSub.startsWith('{') && inner.length === 1 ? 'braced_char' : 'plain';
        }

        const mapKey = `${baseSym}::${normKey.toLowerCase()}`;
        if (!subscriptVariants.has(mapKey)) subscriptVariants.set(mapKey, new Map());
        const variantDetails = subscriptVariants.get(mapKey);
        const exactKey = `${style}:${normKey}`;
        variantDetails.set(exactKey, `${baseSym}_${rawSub}`);

        recordSymbol(baseSym, `${baseSym}_${rawSub}`);
      } else {
        recordSymbol(baseSym, baseSym);
      }
    }
  }

  // Evaluate subscript style collisions
  const collisions = [];
  for (const [key, variantMap] of subscriptVariants.entries()) {
    if (variantMap.size > 1) {
      const [base, subName] = key.split('::');
      const rawForms = Array.from(variantMap.values());
      const distinctExactSubscripts = new Set(Array.from(variantMap.keys()).map((k) => k.split(':')[1]));
      const hasFontMix = Array.from(variantMap.keys()).some((k) => k.startsWith('mathrm:') || k.startsWith('text:')) &&
        Array.from(variantMap.keys()).some((k) => k.startsWith('italic_word:') || k.startsWith('plain:') || k.startsWith('braced_char:'));
      const hasCaseDrift = distinctExactSubscripts.size > 1;
      if (hasFontMix || hasCaseDrift) {
        collisions.push(`${base} (${subName}): ${rawForms.join(' vs ')}`);
      }
    }
  }

  const mixedGreek = Object.entries(greekVariantsUsed)
    .filter(([, set]) => set.size > 1)
    .map(([, set]) => Array.from(set).join(' vs '));

  const proseSentenceCount = scan.proseText.split(/[.!?]+/).filter((s) => s.trim().length > 12).length;
  const standardConstants = new Set(['i', 'e', 'x', 'y', 'z', 't', 'k', 'n', 'c', 'd', '\\pi']);
  const undefinedSymbols = Array.from(symbolMap.values())
    .filter((s) => !s.defined && !standardConstants.has(s.symbol))
    .map((s) => s.symbol);

  const symbols = Array.from(symbolMap.values())
    .map((s) => ({
      symbol: s.symbol,
      count: s.count,
      forms: Array.from(s.forms).slice(0, 5),
      defined: s.defined
    }))
    .sort((a, b) => b.count - a.count || a.symbol.localeCompare(b.symbol));

  return {
    symbols,
    collisions,
    mixedGreek,
    wrapperMix: wrapperStylesUsed.size > 1,
    bareMultiSubs: Array.from(new Set(bareMultiSubs)),
    undefinedSymbols,
    proseSentenceCount,
    rawStripped
  };
}

function checkVectorNotation(scan) {
  const vecSymbols = new Set();
  const boldSymbols = new Set();
  const bmSymbols = new Set();

  for (const blk of scan.allMathBlocks) {
    const content = blk.content;
    let m;
    const vecRe = /\\vec(?:\{([^{}]+)\}|\s+([a-zA-Z]))/g;
    while ((m = vecRe.exec(content)) !== null) {
      vecSymbols.add((m[1] || m[2] || '').trim());
    }
    const boldRe = /\\mathbf\{([^{}]+)\}/g;
    while ((m = boldRe.exec(content)) !== null) {
      boldSymbols.add(m[1].trim());
    }
    const bmRe = /\\(?:bm|boldsymbol)\{([^{}]+)\}/g;
    while ((m = bmRe.exec(content)) !== null) {
      bmSymbols.add(m[1].trim());
    }
  }

  const boldAll = new Set([...boldSymbols, ...bmSymbols]);
  const overlapping = Array.from(vecSymbols).filter((s) => boldAll.has(s));

  if (overlapping.length > 0) {
    return {
      id: 'VECTOR_NOTATION',
      severity: 'critical',
      title: `Vector Notation Drift on Symbol(s): ${overlapping.join(', ')}`,
      detail: `Mixed arrow (\\vec{${overlapping[0]}}) and boldface (\\mathbf{${overlapping[0]}} / \\bm) notation for the same physical vector.`,
      fix: `Standardize every vector symbol to a single convention (APS/PRB prefers \\mathbf{${overlapping[0]}} or \\bm{${overlapping[0]}}).`
    };
  }
  if (vecSymbols.size > 0 && boldAll.size > 0) {
    return {
      id: 'VECTOR_NOTATION',
      severity: 'warning',
      title: 'Mixed \\vec{...} and \\mathbf{...} Vector Styles',
      detail: `Detected arrow vectors (${Array.from(vecSymbols).slice(0, 4).map((s) => `\\vec{${s}}`).join(', ')}) alongside bold vectors (${Array.from(boldAll).slice(0, 4).map((s) => `\\mathbf{${s}}`).join(', ')}).`,
      fix: 'Unify all 3-vectors and wavevectors under either \\mathbf{...} or \\vec{...} throughout the manuscript.'
    };
  }
  if (vecSymbols.size === 0 && boldAll.size === 0) {
    return {
      id: 'VECTOR_NOTATION',
      severity: 'pass',
      title: 'Vector Notation Consistent (Scalar / Implicit)',
      detail: 'No conflicting \\vec{...} vs \\mathbf{...} vector conventions detected.',
      fix: 'No action needed.'
    };
  }
  const styleUsed = boldAll.size > 0 ? '\\mathbf{...} / \\bm{...}' : '\\vec{...}';
  return {
    id: 'VECTOR_NOTATION',
    severity: 'pass',
    title: `Consistent Vector Style (${styleUsed})`,
    detail: `All ${vecSymbols.size + boldAll.size} vector symbol(s) follow ${styleUsed} uniformly.`,
    fix: 'No action needed.'
  };
}

function checkDifferentialOperators(scan) {
  let uprightCount = 0;
  const italicHits = [];

  for (const blk of scan.allMathBlocks) {
    const expr = blk.content;

    const uprightMatches = expr.match(/\\(?:mathrm|text|operatorname)\{d\}\s*(?:\^\d+)?\s*[a-zA-Z\\]|\\dd\b/g);
    if (uprightMatches) uprightCount += uprightMatches.length;

    // 1. Inside integrals (match d<var> or d^n <var> not wrapped in \mathrm/\text/\operatorname and not \delta)
    if (/\\(?:i*int|oint)\b/.test(expr)) {
      const intCleaned = expr
        .replace(/\\(?:mathrm|text|operatorname)\{d[a-zA-Z]*\}/g, ' ')
        .replace(/\\(?:mathrm|text|operatorname)\{d\}/g, ' ');
      const diffInInt = intCleaned.match(/(?<![\\a-zA-Z])d(?:\^\d+)?\s*(?:[xyztrkpquv]|\\theta|\\phi|\\varphi|\\omega|\\tau|\\Omega|\\sigma|\\mathbf\{[a-zA-Z]\}|\\vec\{[a-zA-Z]\})(?![a-zA-Z_])/g);
      if (diffInInt) {
        italicHits.push(...diffInInt.map((s) => s.trim()));
      }
    }

    // 2. Leibniz ordinary derivatives \frac{d...}{d...} or \frac{d}{d...}
    const leibnizRe = /\\(?:d|t)?frac\s*\{\s*d(?:\^\d+)?(?:\s*[a-zA-Z\\]+)?\s*\}\s*\{\s*d\s*(?:[a-zA-Z]|\\[a-zA-Z]+)(?:\^\d+)?\s*\}/g;
    const leibnizHits = expr.match(leibnizRe);
    if (leibnizHits) {
      italicHits.push(...leibnizHits);
    }
  }

  const uniqueItalic = Array.from(new Set(italicHits));
  if (uniqueItalic.length > 0 && uprightCount > 0) {
    return {
      id: 'DIFFERENTIAL_OPERATOR',
      severity: 'critical',
      title: 'Mixed Upright (\\mathrm{d}) & Italic Differential Operators',
      detail: `Found ${uprightCount} upright differential(s) mixed with italic form(s): ${uniqueItalic.slice(0, 4).join(', ')}.`,
      fix: 'Replace italic dx/dt with upright \\,\\mathrm{d}x and \\frac{\\mathrm{d}}{\\mathrm{d}t} for APS/IOP/NIST typography compliance.'
    };
  }
  if (uniqueItalic.length > 0) {
    return {
      id: 'DIFFERENTIAL_OPERATOR',
      severity: 'warning',
      title: `Italic Differential Operator(s) Detected (${uniqueItalic.length})`,
      detail: `Found italic differentials (${uniqueItalic.slice(0, 4).join(', ')}) inside integrals or ordinary derivatives instead of upright \\mathrm{d}.`,
      fix: 'Use \\,\\mathrm{d}x (with thin space \\,) and \\frac{\\mathrm{d}f}{\\mathrm{d}t} so differentials stay distinct from variable d.'
    };
  }
  return {
    id: 'DIFFERENTIAL_OPERATOR',
    severity: 'pass',
    title: uprightCount > 0 ? 'Upright Differential Operators Verified (\\mathrm{d})' : 'Differential Formatting Clean',
    detail: uprightCount > 0
      ? `${uprightCount} differential(s) consistently formatted with upright \\mathrm{d}.`
      : 'No unformatted italic dx/dt differentials found in integrals or derivatives.',
    fix: 'No action needed.'
  };
}

function checkBracketsAndCommutators(scan) {
  const issues = [];

  for (const blk of scan.allMathBlocks) {
    const lineTag = `Line ${blk.line}`;
    let expr = blk.content
      .replace(/\\(?:label|tag|ref|eqref|cite|text|textrm|textbf|textit|mbox|hbox)\{[^{}]*\}/g, ' ')
      .replace(/\\\\\s*\[[^\]]*\]/g, ' ')
      .replace(/\\sqrt\s*\[[^\]]*\]/g, '\\sqrt');

    // 1. Check \left ... \right pairs
    const lrRe = /\\(left|middle|right)\s*(\\[a-zA-Z]+|\\[{}|]|[{}\[\]()|.])/g;
    const lrStack = [];
    let lm;
    while ((lm = lrRe.exec(expr)) !== null) {
      const kind = lm[1];
      const delim = lm[2];
      if (kind === 'left') {
        lrStack.push(delim);
      } else if (kind === 'middle') {
        if (lrStack.length === 0) issues.push(`${lineTag}: \\middle${delim} used outside \\left...\\right`);
      } else if (kind === 'right') {
        if (lrStack.length === 0) issues.push(`${lineTag}: Orphan \\right${delim} with no matching \\left`);
        else lrStack.pop();
      }
    }
    if (lrStack.length > 0) {
      issues.push(`${lineTag}: Unclosed \\left${lrStack[lrStack.length - 1]} missing \\right`);
    }

    // 2. Check literal brackets, parentheses, commutator [A, B], and \langle|\rangle inside block
    const strippedLR = expr
      .replace(/\\(?:left|middle|right)\s*(?:\\[a-zA-Z]+|\\[{}|]|[{}\[\]()|.])/g, ' ')
      .replace(/\\(?:Big|big|Bigg|bigg)[lr]?\s*(?:\\[a-zA-Z]+|\\[{}|]|[{}\[\]()|.])/g, ' ');

    const stack = [];
    const pairs = { '(': ')', '[': ']', '\\{': '\\}', '\\langle': '\\rangle' };
    const closingToOpen = { ')': '(', ']': '[', '\\}': '\\{', '\\rangle': '\\langle' };

    const brRe = /\\langle|\\rangle|\\\{|\\\}|[()[\]]/g;
    let bm;
    while ((bm = brRe.exec(strippedLR)) !== null) {
      const tok = bm[0];
      if (pairs[tok]) {
        stack.push(tok);
      } else if (closingToOpen[tok]) {
        const expected = closingToOpen[tok];
        if (stack.length === 0) {
          issues.push(`${lineTag}: Unmatched closing '${tok}'`);
        } else if (stack[stack.length - 1] !== expected) {
          const top = stack.pop();
          issues.push(`${lineTag}: Bracket/commutator mismatch ('${top}' closed by '${tok}')`);
        } else {
          stack.pop();
        }
      }
    }
    if (stack.length > 0) {
      issues.push(`${lineTag}: Unclosed '${stack[stack.length - 1]}' (missing '${pairs[stack[stack.length - 1]]}')`);
    }
  }

  if (issues.length > 0) {
    return {
      id: 'BRACKET_COMMUTATOR',
      severity: 'critical',
      title: `Unclosed \\left/\\right or Commutator Bracket Imbalance (${issues.length})`,
      detail: issues.slice(0, 3).join('; '),
      fix: 'Ensure every \\left has a matching \\right (use \\right. for invisible closures) and close all [A, B] commutators.'
    };
  }
  return {
    id: 'BRACKET_COMMUTATOR',
    severity: 'pass',
    title: 'All \\left/\\right & Commutator Brackets Balanced',
    detail: `Verified delimiter pairing across ${scan.allMathBlocks.length} math block(s).`,
    fix: 'No action needed.'
  };
}

function checkEquationLabels(scan, rawStripped) {
  const allLabels = new Set();
  const labelRe = /\\label\{([^}]+)\}/g;
  let m;
  while ((m = labelRe.exec(rawStripped)) !== null) {
    allLabels.add(m[1].trim());
  }

  const allRefs = new Set();
  const refRe = /\\(?:eq)?ref\{([^}]+)\}/g;
  while ((m = refRe.exec(rawStripped)) !== null) {
    for (const part of m[1].split(',')) {
      const cleaned = part.trim();
      if (cleaned) allRefs.add(cleaned);
    }
  }

  const missingRefs = Array.from(allRefs).filter((r) => !allLabels.has(r));
  const missingLabelEnvs = [];
  const prefixWarnings = [];
  let legacyDoubleDollar = 0;

  for (const blk of scan.displayBlocks) {
    if (blk.delim === '$$...$$') legacyDoubleDollar += 1;
    if (!blk.numbered) continue;

    const labelsInEnv = [];
    const envLabelRe = /\\label\{([^}]+)\}/g;
    let lm;
    while ((lm = envLabelRe.exec(blk.content)) !== null) {
      labelsInEnv.push(lm[1].trim());
    }

    const rows = splitTopLevelRows(blk.content);
    const activeRows = rows.filter((r) => !/\\(?:nonumber|notag)\b/.test(r));

    if (activeRows.length > 0 && labelsInEnv.length === 0) {
      missingLabelEnvs.push(`Line ${blk.line} (\\begin{${blk.env}})`);
    } else if (activeRows.length > 1 && labelsInEnv.length < activeRows.length) {
      missingLabelEnvs.push(`Line ${blk.line} (\\begin{${blk.env}}: ${labelsInEnv.length}/${activeRows.length} rows labeled)`);
    }

    for (const lbl of labelsInEnv) {
      if (!lbl.startsWith('eq:')) {
        prefixWarnings.push(lbl);
      }
    }
  }

  if (missingLabelEnvs.length > 0 || missingRefs.length > 0) {
    const parts = [];
    if (missingLabelEnvs.length > 0) parts.push(`Missing \\label{eq:...} in ${missingLabelEnvs.slice(0, 3).join(', ')}`);
    if (missingRefs.length > 0) parts.push(`Undefined \\ref/\\eqref target(s): ${missingRefs.slice(0, 4).join(', ')}`);
    return {
      id: 'EQUATION_LABELS',
      severity: 'critical',
      title: 'Missing Equation Label(s) or Broken Cross-Reference',
      detail: parts.join(' | '),
      fix: 'Add \\label{eq:name} to every numbered equation/align row (or \\notag for intermediate algebraic steps).'
    };
  }

  if (prefixWarnings.length > 0 || legacyDoubleDollar > 0) {
    const notes = [];
    if (prefixWarnings.length > 0) notes.push(`Label(s) without 'eq:' prefix: ${prefixWarnings.slice(0, 3).join(', ')}`);
    if (legacyDoubleDollar > 0) notes.push(`Deprecated $$...$$ block(s) detected (${legacyDoubleDollar})`);
    return {
      id: 'EQUATION_LABELS',
      severity: 'warning',
      title: 'Equation Labeling Style Notice',
      detail: notes.join(' | '),
      fix: 'Prefer \\begin{equation}...\\label{eq:...}\\end{equation} over $$...$$ and prefix equation labels with eq:.'
    };
  }

  return {
    id: 'EQUATION_LABELS',
    severity: 'pass',
    title: 'Equation Labels & Cross-References Clean',
    detail: `Verified ${allLabels.size} \\label{...} and ${allRefs.size} \\ref/\\eqref target(s) with zero missing equation labels.`,
    fix: 'No action needed.'
  };
}

function checkColumnOverflow(scan) {
  const overflowCritical = [];
  const overflowWarn = [];
  let maxTokens = 0;

  for (const blk of scan.displayBlocks) {
    if (blk.inWidetext) continue;
    const hasMultilineEnv = blk.env && LINEBREAK_ENVS.has(blk.env);
    const hasSplitInside = /\\begin\{(?:split|aligned|multline|multline\*)\}/.test(blk.content);
    const rows = splitTopLevelRows(blk.content);

    for (const row of rows) {
      const tok = countMathTokens(row);
      const fracNumTok = findMaxFractionNumeratorTokens(row);
      if (tok > maxTokens) maxTokens = tok;

      if (tok > 75 || fracNumTok > 45) {
        overflowCritical.push(`Line ${blk.line} (${tok} tokens${fracNumTok > 45 ? `, numerator ${fracNumTok} tokens` : ''})`);
      } else if ((tok > 60 && !hasMultilineEnv && !hasSplitInside) || fracNumTok > 34) {
        overflowWarn.push(`Line ${blk.line} (${tok} tokens${fracNumTok > 34 ? `, numerator ${fracNumTok} tokens` : ''})`);
      }
    }
  }

  if (overflowCritical.length > 0) {
    return {
      id: 'COLUMN_OVERFLOW',
      severity: 'critical',
      title: `Two-Column (PRB/APS) Equation Overflow Risk (${overflowCritical.length})`,
      detail: `Row exceeds 75-token single-column budget without split/multline: ${overflowCritical.slice(0, 3).join('; ')}.`,
      fix: 'Break wide numerators/chains with \\begin{split} or \\begin{multline}, or factor out an auxiliary dimensionless symbol.'
    };
  }
  if (overflowWarn.length > 0) {
    return {
      id: 'COLUMN_OVERFLOW',
      severity: 'warning',
      title: `Tight Two-Column Equation Width (${overflowWarn.length})`,
      detail: `Approaching 8.6 cm PRB/APS column margin: ${overflowWarn.slice(0, 3).join('; ')}.`,
      fix: 'Consider wrapping with \\begin{split} or \\begin{multline} if journal compilation triggers overfull \\hbox.'
    };
  }
  return {
    id: 'COLUMN_OVERFLOW',
    severity: 'pass',
    title: 'Two-Column (PRB/APS) Width Budget OK',
    detail: `Max single-row expression width is ${maxTokens} tokens (<= 75 token overflow threshold).`,
    fix: 'No action needed.'
  };
}

function checkPhysicalUnits(scan, rawStripped) {
  const allMath = scan.allMathBlocks.map((b) => b.content).join('\n');
  const declaresNaturalUnits = /\\hbar\s*=\s*(?:c\s*=\s*)?1\b|\\hbar\s*=\s*k_B\s*=\s*1|k_B\s*=\s*1\b|\bc\s*=\s*1\b|natural\s+units|atomic\s+units|set\s+\$?\\hbar\s*=\s*1/i.test(rawStripped);

  const hasHbar = /\\hbar\b/.test(allMath);
  const hasKb = /k_\{?(?:\\mathrm\{)?B\}?\}?/.test(allMath);
  const hasLowerKb = /k_\{?(?:\\mathrm\{)?b\}?\}?/.test(allMath);
  const hasSpeedC = /(?<![a-zA-Z\\_])c(?![a-zA-Z_])/.test(
    stripTextWrappersForMathScan(allMath).replace(/_\s*\{[^{}]*\}/g, ' ')
  );

  const criticalIssues = [];
  const warnings = [];

  // 1. Dropped \hbar patterns
  const droppedHbarPatterns = [
    /i\s*(?:\\partial_t|\\frac\{\\partial\}\{\\partial t\})/,
    /\[\s*x\s*,\s*p\s*\]\s*=\s*i\b/,
    /e\^\{\s*-?\s*i\s*(?:H|E)\s*t\s*\}/,
    /\\exp\s*\(\s*-?\s*i\s*(?:H|E)\s*t\s*\)/
  ];
  const droppedHbarFound = droppedHbarPatterns.some((re) => re.test(allMath));
  if (droppedHbarFound && !declaresNaturalUnits) {
    if (hasHbar) {
      criticalIssues.push('Explicit \\hbar used in some equations while dropped in time-evolution/commutator (e.g. i\\partial_t or e^{-iHt})');
    } else {
      warnings.push('Missing \\hbar in quantum time-evolution/commutator without explicit \\hbar = 1 declaration');
    }
  }

  // 2. Lowercase k_b typo or dropped k_B
  if (hasLowerKb) {
    warnings.push('Lowercase k_b detected — standard Boltzmann constant notation is k_B (or k_{\\mathrm{B}})');
  }
  const droppedKbPattern = /(?:e\^\{\s*-?\s*(?:E|H|\\Delta E)\s*\/\s*T\s*\}|\\exp\s*\(\s*-?\s*(?:E|H)\s*\/\s*T\s*\)|\\beta\s*=\s*(?:\\frac\{1\}\{T\}|1\/T))/;
  if (droppedKbPattern.test(allMath) && !declaresNaturalUnits) {
    if (hasKb) {
      criticalIssues.push('k_B appears elsewhere but is omitted in thermal factor E/T or \\beta = 1/T');
    } else {
      warnings.push('Thermal ratio E/T or \\beta=1/T omits k_B without declaring k_B = 1');
    }
  }

  // 3. Relativistic c dropped when c appears elsewhere
  const droppedCPattern = /E\^2\s*=\s*p\^2\s*\+\s*m\^2/;
  if (droppedCPattern.test(allMath) && !declaresNaturalUnits) {
    if (hasSpeedC) {
      criticalIssues.push('Speed of light c used in manuscript but dropped in E^2 = p^2 + m^2');
    } else {
      warnings.push('Natural-unit relation E^2 = p^2 + m^2 used without stating c = 1');
    }
  }

  // 4. Bare italic units inside math mode
  const bareUnits = allMath.match(/\b\d+(?:\.\d+)?\s*(?:meV|eV|keV|MeV|GeV|THz|GHz|MHz|nm|mm|cm|fs|ps|ns|mK|mT)\b/g);
  if (bareUnits && bareUnits.length > 0) {
    warnings.push(`Italic physical unit(s) inside math mode (${bareUnits.slice(0, 3).join(', ')})`);
  }

  if (criticalIssues.length > 0) {
    return {
      id: 'PHYSICAL_UNITS',
      severity: 'critical',
      title: 'Physical Constant / Unit Convention Mismatch',
      detail: criticalIssues.join('; '),
      fix: 'Restore consistent \\hbar, k_B, c factors across all equations or explicitly state natural units (\\hbar = k_B = c = 1).'
    };
  }
  if (warnings.length > 0) {
    return {
      id: 'PHYSICAL_UNITS',
      severity: 'warning',
      title: 'Physical Constant / Dimensionless Sanity Hint',
      detail: warnings.join('; '),
      fix: 'State natural-unit conventions explicitly (\\hbar = 1, k_B = 1) and wrap units in \\mathrm{...} or \\text{...}.'
    };
  }

  const foundConstants = [
    hasHbar ? '\\hbar' : '',
    hasKb ? 'k_B' : '',
    hasSpeedC ? 'c' : ''
  ].filter(Boolean);

  return {
    id: 'PHYSICAL_UNITS',
    severity: 'pass',
    title: 'Physical Constants & Dimensional Sanity Clean',
    detail: declaresNaturalUnits
      ? 'Natural-unit convention explicitly declared and consistent.'
      : foundConstants.length > 0
        ? `Constants (${foundConstants.join(', ')}) applied consistently with zero unit mismatch hints.`
        : 'No dropped \\hbar, k_B, c or bare math-mode unit inconsistencies detected.',
    fix: 'No action needed.'
  };
}

export function auditPhysicsLatex({ latexText = '', title = 'Physics Manuscript' } = {}) {
  const cleanTitle = String(title || 'Physics Manuscript').trim().slice(0, 120) || 'Physics Manuscript';
  const rawInput = String(latexText || '');
  const stripped = stripLatexComments(rawInput);

  if (!stripped.trim()) {
    const emptyChecks = [
      {
        id: 'MATH_DELIMITERS',
        severity: 'critical',
        title: 'Empty LaTeX Manuscript Input',
        detail: 'No LaTeX equations or prose provided to audit.',
        fix: 'Paste a LaTeX section or click "Load Topological Hamiltonian Sample" to run the 8-check audit.'
      }
    ];
    return {
      title: cleanTitle,
      score: 10,
      equationCount: 0,
      symbolCount: 0,
      symbols: [],
      checks: emptyChecks,
      recommendedPack: {
        id: 'pack02',
        name: 'Pack 02 — AI Physics Referee Cross-Audit & SymPy Suite ($24)',
        price: '$24',
        offerKey: 'pack02',
        reason: 'Paste your equations to verify symbols, delimiters, and SymPy Hamiltonian invariants.'
      }
    };
  }

  const scan = scanMathStructure(stripped);
  const checks = [];

  // 1. Balanced math delimiters & \begin/\end
  if (scan.issues.length > 0) {
    checks.push({
      id: 'MATH_DELIMITERS',
      severity: 'critical',
      title: `Unbalanced Math Delimiters or Environments (${scan.issues.length})`,
      detail: scan.issues.slice(0, 3).join(' | '),
      fix: 'Balance every $...$, $$...$$, \\(...\\), \\[...\\], and \\begin{...}/\\end{...} pair.'
    });
  } else {
    checks.push({
      id: 'MATH_DELIMITERS',
      severity: 'pass',
      title: 'Math Delimiters & Environments Balanced',
      detail: `Verified ${scan.displayBlocks.length} display and ${scan.inlineBlocks.length} inline math regions with zero unclosed blocks.`,
      fix: 'No action needed.'
    });
  }

  // 2. Undefined or drifting single-letter physics symbols / inconsistent subscript styles
  const symStats = analyzeSymbolsAndSubscripts(scan, stripped);
  if (symStats.collisions.length > 0 || symStats.mixedGreek.length > 0 || symStats.wrapperMix) {
    const details = [];
    if (symStats.collisions.length > 0) details.push(`Subscript drift: ${symStats.collisions.slice(0, 3).join('; ')}`);
    if (symStats.mixedGreek.length > 0) details.push(`Greek variant drift: ${symStats.mixedGreek.join(', ')}`);
    if (symStats.wrapperMix) details.push('Mixed \\mathrm{...} and \\text{...} text subscripts');
    checks.push({
      id: 'SYMBOL_DRIFT',
      severity: 'critical',
      title: 'Symbol Variant or Subscript Style Drift Detected',
      detail: details.join(' | '),
      fix: 'Standardize multi-letter subscripts to \\mathrm{...} and pick one Greek glyph form (e.g. \\phi vs \\varphi) manuscript-wide.'
    });
  } else if (symStats.bareMultiSubs.length > 0 || (symStats.proseSentenceCount >= 3 && symStats.undefinedSymbols.length > 0)) {
    const warnParts = [];
    if (symStats.bareMultiSubs.length > 0) {
      warnParts.push(`Italic multi-letter subscripts (${symStats.bareMultiSubs.slice(0, 4).join(', ')})`);
    }
    if (symStats.proseSentenceCount >= 3 && symStats.undefinedSymbols.length > 0) {
      warnParts.push(`Symbols not introduced in prose: ${symStats.undefinedSymbols.slice(0, 6).join(', ')}`);
    }
    checks.push({
      id: 'SYMBOL_DRIFT',
      severity: 'warning',
      title: 'Subscript Formatting or Undefined Symbol Notice',
      detail: warnParts.join(' | '),
      fix: 'Wrap descriptive subscripts in \\mathrm{...} (e.g. E_{\\mathrm{tot}}) and define free parameters in surrounding prose.'
    });
  } else {
    checks.push({
      id: 'SYMBOL_DRIFT',
      severity: 'pass',
      title: 'Physics Symbols & Subscript Styles Consistent',
      detail: `Audited ${symStats.symbols.length} distinct symbol(s) across equations with consistent subscript styling.`,
      fix: 'No action needed.'
    });
  }

  // 3. Vector notation consistency
  checks.push(checkVectorNotation(scan));

  // 4. Differential operator formatting
  checks.push(checkDifferentialOperators(scan));

  // 5. Unclosed \left / \right or commutator brackets
  checks.push(checkBracketsAndCommutators(scan));

  // 6. Missing \label{eq:...} on numbered environments
  checks.push(checkEquationLabels(scan, stripped));

  // 7. Narrow two-column PRB/APS overflow risk
  checks.push(checkColumnOverflow(scan));

  // 8. Physical unit / constant sanity warnings
  checks.push(checkPhysicalUnits(scan, stripped));

  let score = 100;
  for (const c of checks) {
    if (c.severity === 'critical') score -= 16;
    else if (c.severity === 'warning') score -= 6;
  }
  score = Math.max(10, Math.min(100, score));

  const criticalCount = checks.filter((c) => c.severity === 'critical').length;
  const warningCount = checks.filter((c) => c.severity === 'warning').length;

  const recommendedPack = criticalCount > 0 || warningCount > 1
    ? {
        id: 'pack02',
        name: 'Pack 02 — AI Physics Referee Cross-Audit & SymPy Suite ($24)',
        price: '$24',
        offerKey: 'pack02',
        reason: `Caught ${criticalCount} critical and ${warningCount} warning issue(s). Run full SymPy Hamiltonian + Berry curvature residual verification locally.`
      }
    : {
        id: 'bundle_all',
        name: 'All-Access Creator Bundle ($45 w/ BUNDLE45)',
        price: '$45 w/ BUNDLE45',
        offerKey: 'bundle_all',
        reason: 'Manuscript notation is clean! Pair symbolic SymPy verification with broadcast 1080p STEM animation kits.'
      };

  return {
    title: cleanTitle,
    score,
    equationCount: scan.displayBlocks.length,
    symbolCount: symStats.symbols.length,
    symbols: symStats.symbols,
    checks,
    recommendedPack
  };
}

export function autoFixPhysicsLatex({ latexText = '', title = 'Physics Manuscript' } = {}) {
  const original = String(latexText || '').replace(/\r\n?/g, '\n');
  const before = auditPhysicsLatex({ title, latexText: original });
  const appliedFixes = [];
  let fixed = original;

  // 1. Unify vector notation (\vec vs \mathbf)
  const vecMatches = fixed.match(/\\vec\{([a-zA-Z]+)\}/g) || [];
  const bfMatches = fixed.match(/\\mathbf\{([a-zA-Z]+)\}/g) || [];
  if (vecMatches.length > 0 && bfMatches.length > 0) {
    const useBold = bfMatches.length >= vecMatches.length;
    if (useBold) {
      fixed = fixed.replace(/\\vec\{([a-zA-Z]+)\}/g, '\\mathbf{$1}');
      appliedFixes.push(`Unified ${vecMatches.length} \\vec{...} token(s) to dominant \\mathbf{...}`);
    } else {
      fixed = fixed.replace(/\\mathbf\{([a-zA-Z]+)\}/g, '\\vec{$1}');
      appliedFixes.push(`Unified ${bfMatches.length} \\mathbf{...} token(s) to dominant \\vec{...}`);
    }
  }

  // 2. Unify Greek variants (\varphi/\phi, \varepsilon/\epsilon, \vartheta/\theta)
  for (const [std, alt] of [['phi', 'varphi'], ['epsilon', 'varepsilon'], ['theta', 'vartheta']]) {
    const stdCount = (fixed.match(new RegExp(`\\\\${std}\\b`, 'g')) || []).length;
    const altCount = (fixed.match(new RegExp(`\\\\${alt}\\b`, 'g')) || []).length;
    if (stdCount > 0 && altCount > 0) {
      const target = stdCount >= altCount ? std : alt;
      const source = target === std ? alt : std;
      fixed = fixed.replace(new RegExp(`\\\\${source}\\b`, 'g'), `\\${target}`);
      appliedFixes.push(`Unified mixed \\${source}/\\${target} to \\${target}`);
    }
  }

  // 3. Normalize multi-letter descriptive subscripts to upright \mathrm{...}
  let subFixCount = 0;
  const subPattern = /_(?:\{(tot|total|eff|max|min|crit|gap|chiral|topo|triv|bulk|edge|rel|kin|pot)\}|(tot|total|eff|max|min|crit|gap|chiral|topo|triv|bulk|edge|rel|kin|pot)\b)/g;
  fixed = fixed.replace(subPattern, (_m, braced, bare) => {
    subFixCount += 1;
    return `_{\\mathrm{${braced || bare}}}`;
  });
  if (subFixCount > 0) {
    appliedFixes.push(`Converted ${subFixCount} multi-letter descriptive subscript(s) to \\mathrm{...}`);
  }

  // 4. Upright differential operators in fractions & integrals/math
  let diffFixCount = 0;
  fixed = fixed.replace(/\\frac\{\s*d\s*([a-zA-Z\\][a-zA-Z0-9\\()]*)\s*\}\{\s*d\s*([a-zA-Z])\s*\}/g, (_m, num, den) => {
    diffFixCount += 1;
    return `\\frac{\\mathrm{d}${num}}{\\mathrm{d}${den}}`;
  });
  fixed = fixed.replace(/(?<!\\mathrm\{)(?<!\\)([ \t])d([xtvkqpr])\b/g, (m, sp, v, offset, full) => {
    // Only apply inside lines containing math indicators
    const lineStart = full.lastIndexOf('\n', offset) + 1;
    const lineEnd = full.indexOf('\n', offset);
    const lineTxt = full.slice(lineStart, lineEnd === -1 ? full.length : lineEnd);
    if (!/[\\$]|int\b/.test(lineTxt)) return m;
    diffFixCount += 1;
    return `${sp}\\,\\mathrm{d}${v}`;
  });
  if (diffFixCount > 0) {
    appliedFixes.push(`Converted ${diffFixCount} italic differential operator(s) to upright \\mathrm{d}`);
  }

  // 5. Physical units & natural constants clarity
  let unitFixCount = 0;
  fixed = fixed.replace(/\b(\d+(?:\.\d+)?)\s*(meV|eV|keV|GeV|THz|GHz|nm|ps|fs)\b/g, (_m, num, unit) => {
    unitFixCount += 1;
    return `${num}\\,\\mathrm{${unit}}`;
  });
  if (!/\\hbar\s*=/.test(fixed)) {
    const beforeNat = fixed;
    fixed = fixed.replace(/e\^\{-E\/T\}/g, () => {
      unitFixCount += 1;
      return 'e^{-E/(k_{\\mathrm{B}} T)}';
    });
    fixed = fixed.replace(/(?<![a-zA-Z\\])i\\partial_t\s*\\psi/g, () => {
      unitFixCount += 1;
      return '\\mathrm{i}\\hbar\\partial_t \\psi';
    });
    if (fixed === beforeNat && unitFixCount === 0) {
      // no change
    }
  }
  if (unitFixCount > 0) {
    appliedFixes.push(`Wrapped ${unitFixCount} unit/constant expression(s) with \\mathrm{...} and explicit \\hbar, k_B`);
  }

  // 6. Balance \left/\right and close obvious unclosed commutator brackets [A, B
  let bracketFixCount = 0;
  const fixLineBrackets = (line) => {
    let out = line;
    const leftCount = (out.match(/\\left\b/g) || []).length;
    const rightCount = (out.match(/\\right\b/g) || []).length;
    if (leftCount > rightCount) {
      const missing = ' \\right.'.repeat(leftCount - rightCount);
      if (/\\\\\s*$/.test(out)) {
        out = out.replace(/(\s*\\\\\s*)$/, `${missing}$1`);
      } else {
        out += missing;
      }
      bracketFixCount += leftCount - rightCount;
    }
    const strippedDelims = out.replace(/\\(?:left|right|middle)\s*(?:\\[a-zA-Z]+|[()[\]|.])/g, ' ');
    const openSq = (strippedDelims.match(/\[/g) || []).length;
    const closeSq = (strippedDelims.match(/\]/g) || []).length;
    if (openSq > closeSq) {
      if (out.includes('\\right.')) {
        out = out.replace(/(\s*\\right\.)/, `]${'$1'}`);
      } else if (/\\\\\s*$/.test(out)) {
        out = out.replace(/(\s*\\\\\s*)$/, '] $1');
      } else {
        out += ']';
      }
      bracketFixCount += 1;
    }
    return out;
  };
  fixed = fixed.split('\n').map((line) => {
    if (/\\(?:left|right)|\[[^\]]*\\sigma|\\\[|\[[A-Z]\s*,/.test(line) && !/\\documentclass|\\usepackage|\\begin\{|\\end\{/.test(line)) {
      return fixLineBrackets(line);
    }
    return line;
  }).join('\n');
  if (bracketFixCount > 0) {
    appliedFixes.push(`Balanced ${bracketFixCount} unclosed \\left/\\right or commutator bracket(s)`);
  }

  // 7. Wrap long (>75 token) rows inside align/align* environments for APS/PRB two-column width
  const countRowTokens = (s) =>
    (s.replace(/\\label\{[^{}]*\}/g, '').match(/\\[a-zA-Z]+|[A-Za-z0-9]+|[=+\-*/<>|()[\],.;:^_]/g) || []).length;

  let wrapFixCount = 0;
  fixed = fixed.replace(/(\\begin\{align\*?\})([\s\S]*?)(\\end\{align\*?\})/g, (_m, openTag, body, closeTag) => {
    const wrappedRows = body.split('\\\\').map((rawRow) => {
      let row = rawRow;
      if (countRowTokens(row) <= 75) return row;

      // First try refactoring overly wide \frac{NUM}{DEN} (>55 tokens inside NUM) into \frac{1}{DEN}(NUM)
      row = row.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, (fracFull, num, den) => {
        if (countRowTokens(num) > 55) {
          return `\\frac{1}{${den}} \\left( ${num} \\right)`;
        }
        return fracFull;
      });

      // Now split at top-level '+' (or inside \left( ... \right) with \right. / \left.)
      const chunks = [];
      let rem = row;
      let guard = 0;
      while (countRowTokens(rem) > 70 && guard < 4) {
        guard += 1;
        let depth = 0;
        let inLeftRight = 0;
        let tokSeen = 0;
        let splitIdx = -1;
        let splitInParen = false;
        for (let i = 0; i < rem.length; i += 1) {
          if (rem.startsWith('\\left(', i)) { inLeftRight += 1; i += 5; tokSeen += 1; continue; }
          if (rem.startsWith('\\right)', i)) { inLeftRight = Math.max(0, inLeftRight - 1); i += 6; tokSeen += 1; continue; }
          const ch = rem[i];
          if (ch === '{') depth += 1;
          else if (ch === '}') depth = Math.max(0, depth - 1);
          else if (ch === '\\') {
            const mCmd = rem.slice(i).match(/^\\[a-zA-Z]+/);
            if (mCmd) { i += mCmd[0].length - 1; tokSeen += 1; continue; }
          } else if (/[A-Za-z0-9=+\-*/<>|()[\],.;:^_]/.test(ch)) {
            tokSeen += 1;
          }
          if (ch === '+' && depth === 0 && tokSeen >= 28 && tokSeen <= 62) {
            splitIdx = i;
            splitInParen = inLeftRight > 0;
          }
        }
        if (splitIdx === -1) break;
        const leftPart = rem.slice(0, splitIdx).trimEnd() + (splitInParen ? ' \\right.' : '') + ' \\notag';
        const rightPart = '\n  &\\quad ' + (splitInParen ? '\\left. ' : '') + '+ ' + rem.slice(splitIdx + 1).trimStart();
        chunks.push(leftPart);
        rem = rightPart;
        wrapFixCount += 1;
      }
      chunks.push(rem);
      return chunks.join(' \\\\');
    });
    return `${openTag}${wrappedRows.join('\\\\')}${closeTag}`;
  });
  if (wrapFixCount > 0) {
    appliedFixes.push(`Wrapped ${wrapFixCount} wide align row(s) (>75 tokens) for two-column PRB/APS layout`);
  }

  // 8. Heal missing \label{eq:...} on numbered equation/align rows (prefer unresolved \ref/\eqref targets first)
  const existingLabels = new Set((fixed.match(/\\label\{([^}]+)\}/g) || []).map((x) => x.slice(7, -1).trim()));
  const unresolvedRefs = [];
  for (const rm of fixed.matchAll(/\\(?:eq)?ref\{([^}]+)\}/g)) {
    const target = rm[1].trim();
    if (target && !existingLabels.has(target) && !unresolvedRefs.includes(target)) {
      unresolvedRefs.push(target);
    }
  }
  let labelFixCount = 0;
  let autoIdx = 1;
  const nextLabel = () => {
    const lbl = unresolvedRefs.length > 0 ? unresolvedRefs.shift() : `eq:auto_${autoIdx++}`;
    existingLabels.add(lbl);
    labelFixCount += 1;
    return lbl;
  };
  fixed = fixed.replace(/\\begin\{(equation|multline)\}([\s\S]*?)\\end\{\1\}/g, (full, env, body) => {
    if (/\\label\{|\\notag\b|\\nonumber\b/.test(body)) return full;
    const cleanBody = body.replace(/\s+$/, '');
    return `\\begin{${env}}${cleanBody} \\label{${nextLabel()}}\n\\end{${env}}`;
  });
  fixed = fixed.replace(/\\begin\{(align|gather)\}([\s\S]*?)\\end\{\1\}/g, (_full, env, body) => {
    const rows = body.split('\\\\').map((row) => {
      if (!row.trim() || /\\label\{|\\notag\b|\\nonumber\b/.test(row)) return row;
      const trimmedEnd = row.replace(/\s+$/, '');
      const trail = row.slice(trimmedEnd.length);
      return `${trimmedEnd} \\label{${nextLabel()}}${trail}`;
    });
    return `\\begin{${env}}${rows.join('\\\\')}\\end{${env}}`;
  });
  if (labelFixCount > 0) {
    appliedFixes.push(`Inserted ${labelFixCount} missing \\label{eq:...} tag(s) on numbered display equation row(s)`);
  }

  // 9. Close dangling single inline '$' delimiter & unclosed \begin{document}
  const strippedCheck = stripLatexComments(fixed);
  let dollarCount = 0;
  for (let i = 0; i < strippedCheck.length; i += 1) {
    if (strippedCheck[i] === '\\') { i += 1; continue; }
    if (strippedCheck[i] === '$') {
      if (strippedCheck[i + 1] === '$') { i += 1; continue; }
      dollarCount += 1;
    }
  }
  if (dollarCount % 2 === 1) {
    if (fixed.includes('\\end{document}')) {
      fixed = fixed.replace(/(\s*\\end\{document\})/, '$$$1');
    } else {
      fixed = `${fixed.trimEnd()}$`;
    }
    appliedFixes.push('Closed dangling inline math delimiter ($)');
  }
  if (/\\begin\{document\}/.test(fixed) && !/\\end\{document\}/.test(fixed)) {
    fixed = `${fixed.trimEnd()}\n\\end{document}\n`;
    appliedFixes.push('Appended missing \\end{document} environment terminator');
  }

  const after = auditPhysicsLatex({ title, latexText: fixed });
  return {
    title: after.title,
    beforeScore: before.score,
    afterScore: after.score,
    fixCount: appliedFixes.length,
    appliedFixes,
    fixedLatex: fixed,
    audit: after
  };
}

const CLEAN_SELF_TEST_TEX = String.raw`
\documentclass[aps,prb,twocolumn]{revtex4-2}
\begin{document}
We study a 1D tight-binding chain with hopping amplitudes $v$ and $w$, wavevector $\mathbf{k}$, off-diagonal block $h(k) = v + w e^{-\mathrm{i}k}$, and reduced Planck constant $\hbar$.
The chiral symmetry of the Hamiltonian $H(\mathbf{k})$ follows
\begin{equation}
  \sigma_z H(\mathbf{k}) \sigma_z = -H(\mathbf{k}), \label{eq:ssh_chiral}
\end{equation}
while the winding invariant is computed via the integral
\begin{equation}
  \nu = \frac{1}{2\pi \mathrm{i}} \int_{0}^{2\pi} \left[ h^{-1}(k) \frac{\mathrm{d} h(k)}{\mathrm{d} k} \right] \,\mathrm{d}k. \label{eq:winding}
\end{equation}
Equations~\eqref{eq:ssh_chiral} and~\eqref{eq:winding} yield energy gap $E_{\mathrm{gap}} = 2|v - w|$ and evolution $\mathrm{i}\hbar \partial_t \psi = H\psi$.
\end{document}
`;

const FLAWED_SELF_TEST_TEX = String.raw`
\begin{document}
We analyze the Bloch Hamiltonian $H(\mathbf{k})$ with phase $\phi$ and energy $E_{\mathrm{tot}}$ at temperature $T$.
First, chiral symmetry and Berry phase satisfy:
\begin{equation}
  \sigma_z H(\vec{k}) \sigma_z = -H(\mathbf{k}) + E_{tot} + \varphi
\end{equation}
The integral over the Brillouin zone and propagator are written as
\begin{align}
  W &= \int_0^{2\pi} \left( \frac{df}{dk} dk + [H, \sigma_z \right. \\
  Z &= e^{-E/T} + i\partial_t \psi + \sum_{n=1}^{N} \frac{a_n b_n c_n d_n + e_n f_n g_n h_n + p_n q_n r_n s_n + u_n v_n w_n x_n + y_n z_n \alpha_n \beta_n + \gamma_n \delta_n \epsilon_n \zeta_n + \eta_n \theta_n \kappa_n \lambda_n + \mu_n \nu_n \xi_n \rho_n}{1 + \lambda_n^2}
\end{align}
Unclosed math delimiter here: $E = \hbar \omega
`;

function runSelfTest() {
  const cleanRes = auditPhysicsLatex({
    title: 'Clean SSH Verification Sample',
    latexText: CLEAN_SELF_TEST_TEX
  });

  if (
    !cleanRes ||
    cleanRes.checks.length !== 8 ||
    cleanRes.equationCount !== 2 ||
    cleanRes.score !== 100 ||
    cleanRes.checks.some((c) => c.severity !== 'pass')
  ) {
    console.error('Clean manuscript self-test failed:', JSON.stringify(cleanRes, null, 2));
    process.exit(1);
  }

  const flawedRes = auditPhysicsLatex({
    title: 'Flawed Hamiltonian Draft',
    latexText: FLAWED_SELF_TEST_TEX
  });

  const nonPassIds = new Set(flawedRes.checks.filter((c) => c.severity !== 'pass').map((c) => c.id));
  const expectedIds = [
    'MATH_DELIMITERS',
    'SYMBOL_DRIFT',
    'VECTOR_NOTATION',
    'DIFFERENTIAL_OPERATOR',
    'BRACKET_COMMUTATOR',
    'EQUATION_LABELS',
    'COLUMN_OVERFLOW',
    'PHYSICAL_UNITS'
  ];

  const missed = expectedIds.filter((id) => !nonPassIds.has(id));
  if (flawedRes.checks.length !== 8 || missed.length > 0 || flawedRes.score >= 50) {
    console.error('Flawed manuscript self-test failed. Missed checks:', missed, JSON.stringify(flawedRes, null, 2));
    process.exit(1);
  }

  const fixRes = autoFixPhysicsLatex({
    title: 'Flawed Hamiltonian Draft',
    latexText: FLAWED_SELF_TEST_TEX
  });
  if (!fixRes || fixRes.fixCount < 5 || fixRes.afterScore < 84) {
    console.error('Auto-fix self-test failed:', JSON.stringify(fixRes, null, 2));
    process.exit(1);
  }

  const emptyRes = auditPhysicsLatex({ latexText: '' });
  if (!emptyRes || emptyRes.score > 20) {
    console.error('Empty manuscript self-test failed:', emptyRes);
    process.exit(1);
  }

  console.log(
    `[PASS] latex-audit self-test OK: cleanScore=${cleanRes.score}/100 (eq=${cleanRes.equationCount}, sym=${cleanRes.symbolCount}), flawedScore=${flawedRes.score}/100 (caught=${nonPassIds.size}/8 checks), autoFix=${fixRes.beforeScore}->${fixRes.afterScore} (${fixRes.fixCount} fixes)`
  );
  process.exit(0);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain && process.argv.includes('--self-test')) {
  runSelfTest();
}
