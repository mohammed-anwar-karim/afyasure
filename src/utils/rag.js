import { DOCS } from '../data/docs';
import { CONFIDENCE_THRESHOLD } from '../data/metrics';
import { policyName } from '../data/policies';

const TIMING_WORDS = /\b(when|start|begin|activate|waiting|how long)\b/;
const MATERNITY_WORDS = /\b(maternity|pregnant|pregnancy|delivery|birth)\b/;
const LIMIT_WORDS = /\b(limit|maximum|cap|how much|cover limit)\b/;
const PREAUTH_WORDS = /\b(pre-?auth(orization)?|authorization|approval|mri|ct scan|scan|surgery)\b/;
const EXCLUSION_WORDS = /\b(exclud(ed|es|ing)?|not covered|what is not)\b/;
const CLAIM_WORDS = /\b(claim|submit|submission|reimbursement|deadline|window)\b/;

function extractMonths(text) {
  const match = text.match(/(\d+)\s*-?\s*month/i);
  return match ? parseInt(match[1], 10) : null;
}

function extractUsdAmount(text) {
  const match = text.match(/USD\s*([\d,]+)/i);
  return match ? match[1] : null;
}

function isMaternityDoc(doc) {
  const haystack = `${doc.title} ${doc.text}`.toLowerCase();
  return MATERNITY_WORDS.test(haystack) || /waiting period/.test(haystack);
}

function citationSuffix(doc) {
  return ` (Source: §${doc.section} ${doc.title} — ${doc.text})`;
}

function relatedSuffix(matches) {
  if (!matches[1]) return '';
  const related = matches[1].doc;
  return ` Related clause: §${related.section} ${related.title} — ${related.text}`;
}

export function retrieve(question, policyScope) {
  const q = question.toLowerCase();
  const tokens = q.split(/[^a-z0-9]+/).filter(Boolean);
  const candidates = DOCS.filter(
    (d) => d.policyId === 'GEN' || !policyScope || d.policyId === policyScope,
  );

  const scored = candidates
    .map((doc) => {
      let hits = doc.keywords.filter((k) =>
        tokens.some((t) => k.includes(t) || t.includes(k)),
      ).length;

      if (MATERNITY_WORDS.test(q) && TIMING_WORDS.test(q) && isMaternityDoc(doc)) {
        hits += 2;
      }

      return { doc, score: hits };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 2);
}

function composeAnswer(question, matches, policyScope) {
  const q = question.toLowerCase();
  const lead = matches[0].doc;
  const schemeLabel = policyScope ? policyName(policyScope) : null;

  if (MATERNITY_WORDS.test(q) && TIMING_WORDS.test(q)) {
    const maternityMatches = matches.filter((m) => isMaternityDoc(m.doc));

    if (!policyScope && maternityMatches.length >= 2) {
      const periods = maternityMatches
        .map((m) => {
          const months = extractMonths(m.doc.text);
          return `${policyName(m.doc.policyId)}: ${months ?? 'see policy'}-month waiting period`;
        })
        .join('; ');

      return (
        `Maternity cover start dates depend on the member's scheme. ` +
        `Waiting periods are — ${periods}. ` +
        `Benefits activate only after the full continuous waiting period from the policy start date.` +
        citationSuffix(maternityMatches[0].doc) +
        relatedSuffix(maternityMatches)
      );
    }

    if (maternityMatches.length > 0) {
      const doc = maternityMatches[0].doc;
      const months = extractMonths(doc.text);
      const schemePart = schemeLabel ? ` under ${schemeLabel}` : ' on your scheme';

      if (months) {
        return (
          `Maternity cover${schemePart} starts after a ${months}-month continuous waiting period ` +
          `from your policy start date. Once complete, benefits such as normal delivery and ` +
          `caesarean section become active.` +
          citationSuffix(doc) +
          relatedSuffix(maternityMatches)
        );
      }
    }
  }

  if (LIMIT_WORDS.test(q)) {
    const amount = extractUsdAmount(lead.text);
    const lower = lead.text.toLowerCase();
    let topic = 'Cover';

    if (/inpatient|hospitalisation|hospitalization/.test(lower)) topic = 'Inpatient cover';
    else if (/outpatient/.test(lower)) topic = 'Outpatient benefit';
    else if (/maternity/.test(lower)) topic = 'Maternity benefit';

    if (amount) {
      return (
        `${topic}${schemeLabel ? ` under ${schemeLabel}` : ''} is up to USD ${amount} per member per year.` +
        citationSuffix(lead) +
        relatedSuffix(matches)
      );
    }
  }

  if (PREAUTH_WORDS.test(q)) {
    return (
      `Pre-authorization is required for the procedures listed in your policy — typically planned surgery, ` +
      `MRI/CT scans, and admissions longer than three days, submitted at least 48 hours in advance.` +
      citationSuffix(lead) +
      relatedSuffix(matches)
    );
  }

  if (EXCLUSION_WORDS.test(q)) {
    return (
      `The following are excluded from cover unless a rider states otherwise: cosmetic surgery, fertility treatment, ` +
      `and self-inflicted injuries.` +
      citationSuffix(lead) +
      relatedSuffix(matches)
    );
  }

  if (CLAIM_WORDS.test(q)) {
    return (
      `Reimbursement claims must be submitted within the deadline stated in your policy, together with original receipts ` +
      `and a completed claim form.` +
      citationSuffix(lead) +
      relatedSuffix(matches)
    );
  }

  return (
    `Based on the approved policy documents: ${lead.text}` +
    (matches[1] ? ` Related: ${matches[1].doc.text}` : '')
  );
}

export function answerFor(question, policyScope) {
  const matches = retrieve(question, policyScope);
  if (matches.length === 0) {
    return { refused: true, confidence: 0.22, matches: [] };
  }

  const topScore = matches[0].score;
  const confidence = Math.min(
    0.95,
    0.55 + topScore * 0.14 + (matches.length > 1 ? 0.05 : 0),
  );

  if (confidence < CONFIDENCE_THRESHOLD) {
    return { refused: true, confidence, matches };
  }

  const text = composeAnswer(question, matches, policyScope);
  return { refused: false, confidence, matches, text };
}
