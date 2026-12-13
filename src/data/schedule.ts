import type { PlanDay } from '../types'

function day(
  plan: 14 | 30,
  n: number,
  title: string,
  focus: string,
  tasks: { label: string; href?: string }[],
  opsNote?: string,
): PlanDay {
  return {
    day: n,
    title,
    focus,
    opsNote,
    tasks: tasks.map((task, index) => ({
      id: `p${plan}-d${String(n).padStart(2, '0')}-t${index + 1}`,
      label: task.label,
      href: task.href,
    })),
  }
}

const t = (label: string, href?: string) => ({ label, href })

export const PLAN_14: PlanDay[] = [
  day(14, 1, 'Set the baseline', 'Learn the exam shape, then get a scored read on all five domains.', [
    t('Read the SY0-801 parameters and the domain weights on the dashboard', '#/dashboard'),
    t('Complete the 25-question diagnostic', '#/diagnostic'),
    t('Skim the Domain 4 guide and mark only the identity, SOAR, and IR gaps', '#/guides?domain=4'),
  ], 'You do not need an OSI-model refresher. You need an honest score by domain.'),
  day(14, 2, 'Controls and change', 'Domain 1 vocabulary: categories, types, and the change record.', [
    t('Study the Domain 1 sections on controls and change management', '#/guides?domain=1'),
    t('Review 12 Domain 1 flashcards', '#/flashcards?domain=1'),
    t('Answer 8 Domain 1 practice questions', '#/quiz?domain=1'),
  ]),
  day(14, 3, 'Cryptography and PKI', 'The highest-yield gap for most working administrators.', [
    t('Study the Domain 1 cryptography and PKI sections', '#/guides?domain=1'),
    t('Read the crypto reference and say each row out loud', '#/reference?tab=crypto'),
    t('Answer the rest of the Domain 1 practice set', '#/quiz?domain=1'),
  ], 'Slow down. Keys, revocation, and forward secrecy are where fluent admins lose points.'),
  day(14, 4, 'Actors, vectors, indicators', 'Domain 2, first half. Name the pattern, do not just feel that the log looks wrong.', [
    t('Study actors, vectors, and indicators in the Domain 2 guide', '#/guides?domain=2'),
    t('Review Domain 2 flashcards on actors and indicators', '#/flashcards?domain=2'),
    t('Answer 10 Domain 2 practice questions', '#/quiz?domain=2'),
  ]),
  day(14, 5, 'Vulnerabilities and AI risk', 'Priority is not a CVSS sort. AI failures are three different events.', [
    t('Study prioritization and the AI section of the Domain 2 guide', '#/guides?domain=2'),
    t('Answer the remaining Domain 2 practice questions', '#/quiz?domain=2'),
    t('Run an acronym quiz of 20 items', '#/reference?tab=acronyms&quiz=1'),
  ], 'Prompt injection, training-data poisoning, and pasting secrets into a public model are different answers.'),
  day(14, 6, 'Architecture and Zero Trust', 'Where systems sit, and why a flat LAN is not a control.', [
    t('Study cloud, OT, and Zero Trust in the Domain 3 guide', '#/guides?domain=3'),
    t('Complete the zone-placement PBQ', '#/pbq?lab=zones'),
    t('Review 10 Domain 3 flashcards', '#/flashcards?domain=3'),
  ]),
  day(14, 7, 'Data roles and resilience', 'RTO, RPO, MTTR, MTBF, and the backup chain.', [
    t('Write the four resilience definitions from memory, then check the guide', '#/guides?domain=3'),
    t('Drill insecure versus secure ports', '#/reference?tab=ports'),
    t('Answer a mixed 12-question practice set and review every miss', '#/quiz?filter=missed'),
  ], 'If you can swap RTO and RPO under pressure, you will miss easy items. Fix that today.'),
  day(14, 8, 'Operations, fast', 'Endpoint and network hardening is your day job. Move quickly.', [
    t('Skim Domain 4 hardening and stop on EDR, allow listing, WAF, and DMARC', '#/guides?domain=4'),
    t('Complete the firewall ACL lab', '#/pbq?lab=acl'),
    t('Review 10 Domain 4 flashcards', '#/flashcards?domain=4'),
  ], 'Do not spend this day relearning what a firewall is. Spend it on the lab.'),
  day(14, 9, 'Identity', 'Federation, PAM, and phishing-resistant MFA.', [
    t('Study the identity section of the Domain 4 guide', '#/guides?domain=4'),
    t('Answer 12 Domain 4 practice questions', '#/quiz?domain=4'),
    t('Review the IAM flashcards until OAuth and OIDC stay distinct', '#/flashcards?domain=4'),
  ], 'You know Active Directory. The exam wants SAML, OAuth versus OpenID Connect, TACACS+, and FIDO2.'),
  day(14, 10, 'Detection and automation', 'SIEM, logs, vulnerability operations, SOAR.', [
    t('Study detection and automation in the Domain 4 guide', '#/guides?domain=4'),
    t('Complete the SIEM triage lab', '#/pbq?lab=siem'),
    t('Answer 10 more Domain 4 questions', '#/quiz?domain=4'),
  ]),
  day(14, 11, 'Response, then governance', 'Contain before you wipe. Then start the policy stack.', [
    t('Complete the incident-response lab', '#/pbq?lab=ir'),
    t('Study the document types in the Domain 5 guide', '#/guides?domain=5'),
    t('Review Domain 5 flashcards on policy and risk formulas', '#/flashcards?domain=5'),
  ]),
  day(14, 12, 'Risk and vendors', 'ALE on paper, then the contract clauses.', [
    t('Study risk decisions and third-party oversight', '#/guides?domain=5'),
    t('Answer the Domain 5 practice set', '#/quiz?domain=5'),
    t('Complete the control-matrix lab', '#/pbq?lab=controls'),
  ], 'Be able to compute ALE and to choose avoid, mitigate, transfer, or accept without rereading the definitions.'),
  day(14, 13, 'Repair the gaps', 'Only weak material. No new topics.', [
    t('Clear the flashcard queue that is due or marked needs-review', '#/flashcards?queue=due'),
    t('Redo every missed and flagged question', '#/quiz?filter=missed'),
    t('Repeat any PBQ under 80%', '#/pbq'),
  ]),
  day(14, 14, 'Timed mock', 'A quiet 90 minutes, then a short repair of the worst domain.', [
    t('Sit the 90-question, 90-minute mock with no notes', '#/mock'),
    t('Review the domain breakdown and read every explanation you missed', '#/mock'),
    t('Practice only the weakest domain with whatever time is left', '#/quiz'),
  ], 'Block the time. Unanswered items are wrong, the same as on test day. A miss is a study assignment.'),
]

export const PLAN_30: PlanDay[] = [
  day(30, 1, 'Orientation and diagnostic', 'Exam shape and a baseline across all five domains.', [
    t('Read the dashboard callout: weights, 90 items, 90 minutes, 750', '#/dashboard'),
    t('Complete the diagnostic', '#/diagnostic'),
    t('Note the two highest-impact domains and do not argue with the score', '#/dashboard'),
  ], 'Networking and operating systems are a skim. PKI, AI risk, governance, and the labs are the work.'),
  day(30, 2, 'Control types', 'Category and type, with admin examples.', [
    t('Study control categories and types', '#/guides?domain=1'),
    t('Review the first half of the Domain 1 flashcards', '#/flashcards?domain=1'),
    t('Answer 6 Domain 1 questions', '#/quiz?domain=1'),
  ]),
  day(30, 3, 'Change management', 'Backout, emergency path, separation of duties.', [
    t('Restudy the change section and the trap note', '#/guides?domain=1'),
    t('Answer 4 more Domain 1 questions', '#/quiz?domain=1'),
    t('Acronym quiz, 15 items', '#/reference?tab=acronyms&quiz=1'),
  ]),
  day(30, 4, 'Symmetric, hash, and signatures', 'Which tool provides which property.', [
    t('Study the cryptography section', '#/guides?domain=1'),
    t('Work the crypto reference table', '#/reference?tab=crypto'),
    t('Review crypto flashcards', '#/flashcards?domain=1'),
  ], 'Say, before you look, whether the requirement is confidentiality, integrity, or non-repudiation.'),
  day(30, 5, 'PKI and key management', 'Chain, revocation, HSM, escrow, forward secrecy.', [
    t('Finish the Domain 1 guide', '#/guides?domain=1'),
    t('Answer the remaining Domain 1 questions', '#/quiz?domain=1'),
    t('Redo any Domain 1 miss from earlier in the week', '#/quiz?filter=missed'),
  ]),
  day(30, 6, 'Domain 1 repair', 'Only cards and misses.', [
    t('Clear due Domain 1 cards', '#/flashcards?domain=1&queue=due'),
    t('Redo missed Domain 1 questions', '#/quiz?domain=1&filter=missed'),
    t('Skim the control-matrix lab but do not grade it yet', '#/pbq?lab=controls'),
  ]),
  day(30, 7, 'Week review', 'Light day. Keep the streak, do not add scope.', [
    t('20-question mixed practice set', '#/quiz'),
    t('Acronym quiz, 20 items', '#/reference?tab=acronyms&quiz=1'),
    t('Check the projection and write down the top gap', '#/dashboard'),
  ]),
  day(30, 8, 'Threat actors', 'Motive from the clues, not from the logo.', [
    t('Study actors in the Domain 2 guide', '#/guides?domain=2'),
    t('Review actor flashcards', '#/flashcards?domain=2'),
    t('Answer 6 Domain 2 questions', '#/quiz?domain=2'),
  ]),
  day(30, 9, 'Vectors and surfaces', 'Watering hole, supply chain, vishing, shadow IT.', [
    t('Study vectors', '#/guides?domain=2'),
    t('Answer 6 Domain 2 questions', '#/quiz?domain=2'),
    t('Review vector flashcards', '#/flashcards?domain=2'),
  ]),
  day(30, 10, 'Malicious indicators', 'Spray, brute force, travel, beaconing, DNS tunnels.', [
    t('Study the indicator list until you can recite it', '#/guides?domain=2'),
    t('Answer 6 Domain 2 questions', '#/quiz?domain=2'),
    t('Port table: mark every clear-text protocol you still run', '#/reference?tab=ports'),
  ]),
  day(30, 11, 'Vulnerability priority', 'CVE, CVSS, exposure, known exploited.', [
    t('Study prioritization and the classic bug classes', '#/guides?domain=2'),
    t('Answer 6 Domain 2 questions', '#/quiz?domain=2'),
    t('Review SQLi, XSS, SSRF, and TOCTOU cards', '#/flashcards?domain=2'),
  ]),
  day(30, 12, 'AI security risks', 'Three failures, kept separate.', [
    t('Study the AI section and the trap note', '#/guides?domain=2'),
    t('Finish the Domain 2 question set', '#/quiz?domain=2'),
    t('Redo Domain 2 misses', '#/quiz?domain=2&filter=missed'),
  ], 'Injection is inference-time. Poisoning is training-time. Exposure is a person pasting data into a model they do not control.'),
  day(30, 13, 'Domain 2 repair', 'Cards and misses only.', [
    t('Clear due Domain 2 cards', '#/flashcards?domain=2&queue=due'),
    t('Mixed 10-question set', '#/quiz'),
    t('Acronym quiz, 15 items', '#/reference?tab=acronyms&quiz=1'),
  ]),
  day(30, 14, 'Midpoint check', 'Half the bank, no timer pressure.', [
    t('Answer a 40-question mixed set in study mode', '#/quiz'),
    t('Review every explanation you missed', '#/quiz?filter=missed'),
    t('Compare the projection to the day-1 diagnostic', '#/dashboard'),
  ]),
  day(30, 15, 'Cloud responsibility', 'IaaS, PaaS, SaaS, and the public bucket.', [
    t('Study the cloud section', '#/guides?domain=3'),
    t('Answer 6 Domain 3 questions', '#/quiz?domain=3'),
    t('Review cloud flashcards', '#/flashcards?domain=3'),
  ]),
  day(30, 16, 'Zero Trust', 'Location is not authentication.', [
    t('Study Zero Trust and ZTNA', '#/guides?domain=3'),
    t('Answer 4 Domain 3 questions', '#/quiz?domain=3'),
    t('Start the zone-placement lab and leave it ungraded if you are unsure', '#/pbq?lab=zones'),
  ]),
  day(30, 17, 'OT segmentation', 'Safety first, no flat network, no reckless scans.', [
    t('Study the OT paragraphs', '#/guides?domain=3'),
    t('Grade the zone-placement lab', '#/pbq?lab=zones'),
    t('Review OT and Zero Trust cards', '#/flashcards?domain=3'),
  ]),
  day(30, 18, 'Data roles', 'Owner, custodian, steward, controller, processor.', [
    t('Study data roles and DLP', '#/guides?domain=3'),
    t('Answer 5 Domain 3 questions', '#/quiz?domain=3'),
    t('Review the role flashcards', '#/flashcards?domain=3'),
  ]),
  day(30, 19, 'Resilience metrics', 'The numbers, the sites, and the backup chain.', [
    t('Write RTO, RPO, MTTR, MTBF, and MTTF from memory', '#/guides?domain=3'),
    t('Finish the Domain 3 question set', '#/quiz?domain=3'),
    t('Review backup and site cards', '#/flashcards?domain=3'),
  ], 'Differential restore is full plus the latest differential. Incremental restore is full plus every incremental. Say it before you click.'),
  day(30, 20, 'Domain 3 repair', 'Misses, then a short mixed set.', [
    t('Redo Domain 3 misses', '#/quiz?domain=3&filter=missed'),
    t('Clear due Domain 3 cards', '#/flashcards?domain=3&queue=due'),
    t('15-question mixed set', '#/quiz'),
  ]),
  day(30, 21, 'Endpoint and wireless skim', 'Only the deltas.', [
    t('Skim EDR, allow listing, FDE, 802.1X, and WPA3', '#/guides?domain=4'),
    t('Answer 6 Domain 4 questions', '#/quiz?domain=4'),
    t('Review those flashcards', '#/flashcards?domain=4'),
  ], 'If a paragraph only restates your job, skip it.'),
  day(30, 22, 'Application and data paths', 'WAF, queries, secrets, DMARC.', [
    t('Study the application and mail controls', '#/guides?domain=4'),
    t('Complete the ACL lab', '#/pbq?lab=acl'),
    t('Answer 6 Domain 4 questions', '#/quiz?domain=4'),
  ]),
  day(30, 23, 'Assets and vulnerabilities', 'Inventory first. Credentialed scans. Virtual patches.', [
    t('Study vulnerability operations', '#/guides?domain=4'),
    t('Answer 6 Domain 4 questions', '#/quiz?domain=4'),
    t('Review the matching cards', '#/flashcards?domain=4'),
  ]),
  day(30, 24, 'SIEM and logs', 'Correlation, time, and off-box copies.', [
    t('Study the detection section', '#/guides?domain=4'),
    t('Complete the SIEM lab', '#/pbq?lab=siem'),
    t('Answer 4 Domain 4 questions', '#/quiz?domain=4'),
  ]),
  day(30, 25, 'IAM, federation, PAM', 'The identity day. Do not rush it.', [
    t('Study identity until the protocol pairs stick', '#/guides?domain=4'),
    t('Answer 8 Domain 4 questions', '#/quiz?domain=4'),
    t('Review IAM flashcards', '#/flashcards?domain=4'),
  ], 'OAuth authorizes. OIDC authenticates. TACACS+ is for devices. FIDO2 survives a SIM swap. A service account is not a domain admin.'),
  day(30, 26, 'SOAR and assisted workflows', 'Automate the repeatable part. A person owns destruction.', [
    t('Study automation', '#/guides?domain=4'),
    t('Finish remaining Domain 4 questions', '#/quiz?domain=4'),
    t('Grade the control-matrix lab', '#/pbq?lab=controls'),
  ]),
  day(30, 27, 'Incident response', 'Sequence, evidence, custody.', [
    t('Study the IR section and recite the six phases', '#/guides?domain=4'),
    t('Complete the IR lab', '#/pbq?lab=ir'),
    t('Redo any Domain 4 miss', '#/quiz?domain=4&filter=missed'),
  ]),
  day(30, 28, 'Governance documents', 'Policy through guideline, plus the AUP.', [
    t('Study document types and training', '#/guides?domain=5'),
    t('Answer 8 Domain 5 questions', '#/quiz?domain=5'),
    t('Review governance flashcards', '#/flashcards?domain=5'),
  ]),
  day(30, 29, 'Risk, vendors, and a full card sweep', 'Math, contracts, and anything still marked review.', [
    t('Study risk and third parties, and do the ALE examples on paper', '#/guides?domain=5'),
    t('Finish Domain 5 questions and redo misses', '#/quiz?domain=5'),
    t('Clear the entire due flashcard queue', '#/flashcards?queue=due'),
  ]),
  day(30, 30, 'Full mock and repair', 'The same conditions as test day.', [
    t('Sit the 90-minute mock', '#/mock'),
    t('Read every missed explanation', '#/mock'),
    t('One short set in the weakest domain, then stop', '#/quiz'),
  ], 'If the scaled score is under 750, the weakest domain on the report is tomorrow’s only topic. Do not restart the whole plan.'),
]

export const PLANS = { '14': PLAN_14, '30': PLAN_30 } as const
