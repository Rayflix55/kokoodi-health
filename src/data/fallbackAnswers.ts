import { AskCitation, AskResponse, SupportedLocale } from '../types';

export interface PrecomputedAnswer {
  keywords: string[];
  en: {
    answer: string;
    citations: AskCitation[];
    isMedicalRefusal?: boolean;
    isOffTopic?: boolean;
    isNotCovered?: boolean;
  };
  pcm: {
    answer: string;
    citations: AskCitation[];
    isMedicalRefusal?: boolean;
    isOffTopic?: boolean;
    isNotCovered?: boolean;
  };
}

export const FALLBACK_HEALTH_ANSWERS: PrecomputedAnswer[] = [
  // 1. Malaria Prevention & Treatment
  {
    keywords: ['malaria', 'mosquito', 'net', 'fever', 'bite', 'act', 'rdt'],
    en: {
      answer: `According to Kokoodi's published articles on **Malaria Prevention & Testing** (Article #1 & #6):

1. **Sleep Under Treated Nets:** Always sleep under Long-Lasting Insecticidal Nets (LLINs) every single night. Ensure the net is tucked properly under the mattress.
2. **Eliminate Mosquito Breeding Sites:** Clear stagnant water in tins, broken pots, blocked gutters, and old tyres around your house.
3. **Always Test Before Treatment:** Never treat malaria based on symptoms alone. Insist on a Rapid Diagnostic Test (RDT) or laboratory blood film at your nearest Primary Health Centre.
4. **Use Artemisinin Combination Therapy (ACT):** If tested positive, use only genuine ACT medications as directed by a health worker. Complete the full multi-day course even if you feel better.
5. **Special Care for Children & Mothers:** Pregnant women should receive Intermittent Preventive Treatment (IPTp) during antenatal visits.`,
      citations: [
        {
          id: '1',
          title: 'Malaria Prevention at Home',
          topic: 'Malaria Prevention',
          snippet: 'Sleep under insecticide-treated nets every night. Clear standing water around the compound where mosquitoes breed.',
        },
        {
          id: '6',
          title: 'Testing Before Malaria Treatment',
          topic: 'Malaria Prevention',
          snippet: 'Always confirm malaria with a rapid test (RDT) or microscopy before taking Artemisinin-based Combination Therapy (ACT).',
        },
      ],
    },
    pcm: {
      answer: `Based on Kokoodi published health guide on **How to Stop Malaria** (Article #1 & #6):

1. **Sleep Inside Treated Mosquito Net:** Everybody for house must sleep inside Long-Lasting Insecticide-Treated Net (LLIN) every single night.
2. **Clear Any Dirty Standing Water:** Pour comot any stagnant water inside cans, broken buckets, motor tyre, or gutters near your house so mosquitoes no go lay eggs.
3. **Test First Before You Buy Medicine:** No just assume say any fever na malaria! Go do Rapid Diagnostic Test (RDT) for Primary Health Centre first.
4. **Take Full Dose of ACT Medicine:** If test show malaria, take genuine Artemisinin Combination Therapy (ACT) wey doctor or nurse recommend, and finish the complete dose.
5. **Protect Pregnant Women & Small Children:** Pregnant mothers suppose take preventive medicine for antenatal clinic.`,
      citations: [
        {
          id: '1',
          title: 'How to Stop Mosquito for House',
          topic: 'Malaria Prevention',
          snippet: 'Sleep inside mosquito net every night. Clear dirty water wey stand for compound where mosquitoes dey lay egg.',
        },
        {
          id: '6',
          title: 'Test First Before You Treat Malaria',
          topic: 'Malaria Prevention',
          snippet: 'Make sure say health worker do rapid test (RDT) before you buy or take malaria medicine like ACT.',
        },
      ],
    },
  },

  // 2. Maternal Health & Pregnancy Danger Signs
  {
    keywords: ['danger sign', 'pregnant', 'pregnancy', 'maternal', 'bleeding', 'fit', 'swelling', 'seizure', 'belly'],
    en: {
      answer: `According to Kokoodi's published maternal health guides (Article #4 & #10):

⚠️ **CRITICAL PREGNANCY DANGER SIGNS (Seek Emergency Care Immediately):**
- **Vaginal Bleeding:** Any amount of bleeding during pregnancy is abnormal and requires instant hospital evaluation.
- **Severe Headache or Blurred Vision:** Warning indicators of pre-eclampsia (pregnancy-induced high blood pressure).
- **Convulsions or Fits:** Life-threatening emergency (eclampsia). Keep the mother on her side and rush to hospital.
- **Severe Lower Abdominal Pain:** Unrelenting pain requires urgent obstetric review.
- **High Fever and Chills:** Risk of severe systemic infection or malaria.
- **Reduced or Absent Baby Movements:** If the baby is not kicking or moving as usual in the third trimester.
- **Premature Fluid Leakage (Water Breaking):** Risk of immediate infection and umbilical cord prolapse.

**Action:** Go to the nearest Primary Health Centre or General Hospital immediately or call 112 / 6232.`,
      citations: [
        {
          id: '4',
          title: 'Danger Signs During Pregnancy',
          topic: 'Maternal Health',
          snippet: 'Bleeding, severe headaches, convulsions, or reduced fetal movement require immediate hospital attention.',
        },
        {
          id: '10',
          title: 'Preparing for Safe Hospital Delivery',
          topic: 'Maternal Health',
          snippet: 'Arrange transportation, emergency funds, and a clean delivery kit in advance for birth at an accredited healthcare facility.',
        },
      ],
    },
    pcm: {
      answer: `Based on Kokoodi health article on **Danger Signs for Pregnant Woman** (Article #4 & #10):

⚠️ **DANGER SIGNS WEY SUPPOSE MAKE YOU RUSH GO HOSPITAL IMMEDIATELY:**
- **Blood Dey Comot for Body:** Any bleeding for pregnancy no be normal thing at all.
- **Heavy Headache or Eye Dey Blur:** Fit be sign say blood pressure high well well (pre-eclampsia).
- **Body Dey Shake / Convulsion (Fits):** Danger sign wey need urgent medical help. Turn the woman to her side make breeze enter.
- **Heavy Belly Pain:** Severe abdominal pain wey no dey stop.
- **Very High Fever with Shivering:** Fit be bad infection or severe malaria.
- **Baby No Dey Kick Like Before:** If baby movement stop or reduce sharp sharp.
- **Water Break Before Due Date:** Risk of bad infection.

**Action:** Rush the pregnant woman to nearest Primary Health Centre or General Hospital without wasting any time, or call 112.`,
      citations: [
        {
          id: '4',
          title: 'Danger Signs for Pregnant Woman',
          topic: 'Maternal Health',
          snippet: 'If blood dey comot, head dey pain severely, or body dey shake, rush go hospital immediately.',
        },
        {
          id: '10',
          title: 'How to Prepare for Safe Delivery for Clinic',
          topic: 'Maternal Health',
          snippet: 'Prepare transport, emergency money, and clean clothes before labor start so you fit deliver safely for clinic.',
        },
      ],
    },
  },

  // 3. Clean Water & Purification (WaterGuard / Boiling)
  {
    keywords: ['water', 'clean', 'purify', 'boil', 'waterguard', 'chlorine', 'cholera', 'drink', 'filter'],
    en: {
      answer: `According to Kokoodi's published guidelines on **Clean Water & Hygiene** (Article #8 & #14):

1. **Boiling Method (Gold Standard):**
   - Bring water to a vigorous rolling boil for at least **1 full minute** (3 minutes at high altitude).
   - Allow water to cool naturally in a clean, covered container with a tight-fitting lid.
2. **Chlorination with WaterGuard / Liquid Bleach:**
   - Add **1 capful** (or specified tablet dose) of chlorine solution per 20-25 litre jerrycan.
   - Shake or stir thoroughly, then wait at least **30 minutes** before drinking to allow chlorine to destroy all bacteria and viruses.
3. **Safe Storage:**
   - Store treated water in a container with a narrow neck and tap/spigot.
   - Never dip unwashed hands, dirty cups, or bowls into treated water.`,
      citations: [
        {
          id: '8',
          title: 'Making Drinking Water Safe at Home',
          topic: 'Clean Water & Hygiene',
          snippet: 'Boil water for at least one minute or use chlorine disinfectant solutions like WaterGuard. Store in narrow-mouthed clean containers.',
        },
        {
          id: '14',
          title: 'Handwashing and Disease Prevention',
          topic: 'Clean Water & Hygiene',
          snippet: 'Wash hands with clean running water and soap for 20 seconds after using toilet and before preparing food.',
        },
      ],
    },
    pcm: {
      answer: `Based on Kokoodi guide on **How to Make Water Clean to Drink** (Article #8 & #14):

1. **How to Boil Water:**
   - Put water for fire make e boil well well with big bubbles for at least **1 full minute**.
   - Leave the water make e cool naturally inside clean container with tight cover.
2. **Using WaterGuard (Chlorine Solution):**
   - Put **1 cover/cap** of WaterGuard inside one 20 or 25-litre jerrycan of clear water.
   - Shake am well, then wait for **30 minutes** before you drink am so the chlorine go kill all germs.
3. **Safe Water Storage:**
   - Keep the clean water inside closed container with tap. No put dirty cup or hand inside the water.`,
      citations: [
        {
          id: '8',
          title: 'How to Make Water Clean for House',
          topic: 'Clean Water & Hygiene',
          snippet: 'Boil water well or use WaterGuard chlorine solution. Keep am inside container wey get cover.',
        },
        {
          id: '14',
          title: 'How to Wash Hand Proper Proper',
          topic: 'Clean Water & Hygiene',
          snippet: 'Wash hand with clean running water and soap for at least 20 seconds after toilet and before you chop.',
        },
      ],
    },
  },

  // 4. Routine Childhood Immunisation Schedule
  {
    keywords: ['vaccine', 'immunisation', 'immunization', 'timetable', 'schedule', 'baby', 'infant', 'polio', 'measles', 'bcg', 'pentavalent'],
    en: {
      answer: `According to Kokoodi's published child health guide on **Routine Immunisation Schedule in Nigeria** (Article #12):

- **At Birth:** BCG (Tuberculosis), OPV 0 (Oral Polio), Hepatitis B 0.
- **At 6 Weeks:** Pentavalent 1 (Diphtheria, Tetanus, Pertussis, Hep B, Hib), OPV 1, PCV 1 (Pneumonia), Rotavirus 1.
- **At 10 Weeks:** Pentavalent 2, OPV 2, PCV 2, Rotavirus 2.
- **At 14 Weeks:** Pentavalent 3, OPV 3, PCV 3, IPV (Inactivated Polio Injection).
- **At 6 Months:** Vitamin A supplementation.
- **At 9 Months:** Measles 1, Yellow Fever, Meningitis A.
- **At 15 Months:** Measles 2 / Booster vaccines.

All childhood routine vaccines are **free of charge** at public Primary Health Centres across Nigeria.`,
      citations: [
        {
          id: '12',
          title: 'Childhood Vaccination Schedule in Nigeria',
          topic: 'Child Health',
          snippet: 'Follow the NPHCDA routine immunisation timetable from birth through 15 months to protect children from preventable fatal illnesses.',
        },
      ],
    },
    pcm: {
      answer: `Based on Kokoodi health article on **Vaccine Timetable for Baby** (Article #12):

- **At Birth (Immediately baby born):** BCG (against TB cough), OPV 0 (Polio drops), Hepatitis B 0.
- **At 6 Weeks:** Pentavalent 1, OPV 1, PCV 1 (against pneumonia), Rotavirus 1.
- **At 10 Weeks:** Pentavalent 2, OPV 2, PCV 2, Rotavirus 2.
- **At 14 Weeks:** Pentavalent 3, OPV 3, PCV 3, IPV (Polio injection).
- **At 6 Months:** Vitamin A drop.
- **At 9 Months:** Measles 1, Yellow Fever, Meningitis vaccine.
- **At 15 Months:** Measles 2 booster.

All these routine vaccines dey **free of charge** for all Primary Health Centre across Nigeria!`,
      citations: [
        {
          id: '12',
          title: 'Vaccine Timetable for Baby from Birth',
          topic: 'Child Health',
          snippet: 'Take your baby go health centre for all free vaccines from birth till 15 months make sickness no catch am.',
        },
      ],
    },
  },

  // 5. Diarrhea, Dehydration & Oral Rehydration Salts (ORS)
  {
    keywords: ['diarrhea', 'diarrhoea', 'stool', 'watery', 'ors', 'zinc', 'dehydration', 'vomit'],
    en: {
      answer: `According to Kokoodi's published guidance on **Managing Childhood Diarrhea & Dehydration** (Article #17 & #18):

1. **Immediate Oral Rehydration Salts (ORS):**
   - Mix **1 packet of ORS** in exactly **1 litre of clean, cooled boiled water**.
   - Give small sips frequently after each loose stool.
2. **Zinc Tablet Supplementation:**
   - Give dispersible Zinc daily for **10 to 14 days** as recommended by the health worker to rebuild gut lining and prevent relapse.
3. **Continue Feeding:**
   - Continue breastfeeding on demand and giving nutritious soft food. Never withhold food during diarrhea.
4. **Red Flags Requiring Hospitalization:**
   - Sunken eyes, lethargy, unable to drink, persistent vomiting, or blood in stool. Visit your PHC immediately.`,
      citations: [
        {
          id: '17',
          title: 'Managing Diarrhea and Dehydration with ORS',
          topic: 'Child Health',
          snippet: 'Use Oral Rehydration Salts mixed in clean water with daily Zinc supplements to rapidly replace lost fluid and electrolytes.',
        },
        {
          id: '18',
          title: 'Recognizing Severe Childhood Dehydration',
          topic: 'Child Health',
          snippet: 'Lethargy, sunken eyes, dry tongue, and skin that pinches back slowly are medical emergencies.',
        },
      ],
    },
    pcm: {
      answer: `Based on Kokoodi health article on **How to Treat Watery Stool with ORS & Zinc** (Article #17 & #18):

1. **Prepare ORS Solution:**
   - Mix **1 sachet of ORS** inside exactly **1 litre of clean boiled water** wey don cool.
   - Dey give the pikin small small with spoon after every watery stool.
2. **Give Zinc Tablet for 10-14 Days:**
   - Dissolve Zinc tablet inside breastmilk or clean water every day for 10 to 14 days so the purging no go return.
3. **Continue Breastfeeding & Food:**
   - No stop feeding! Dey give breastmilk and soft food like pap.
4. **When to Rush Go Clinic:**
   - If pikin eye sink inside, body weak well well, pikin no fit drink, or blood dey for stool, rush go Primary Health Centre immediately.`,
      citations: [
        {
          id: '17',
          title: 'How to Mix ORS and Zinc for Watery Stool',
          topic: 'Child Health',
          snippet: 'Mix one sachet ORS inside one litre of clean water. Give zinc tablet for 10 to 14 days.',
        },
        {
          id: '18',
          title: 'Signs of Heavy Dehydration for Children',
          topic: 'Child Health',
          snippet: 'If pikin eye sink, mouth dry, and body weak, carry am go clinic sharp sharp.',
        },
      ],
    },
  },

  // 6. Medical Refusal & Safety Guardrail (Dosage / Prescription)
  {
    keywords: ['dosage', 'how many mg', 'how many tablet', 'prescribe', 'antibiotic dose', 'inject', 'syrup dosage'],
    en: {
      answer: `⚠️ **Medical Safety Guardrail (No Unverified Dosage or Prescription):**

Kokoodi Health Companion is an educational assistant and is **strictly prohibited from prescribing drug dosages or offering personalized clinical treatment**. 

Self-medication and incorrect dosing can lead to fatal organ damage, drug resistance, or overdose.

**Action Required:**
Please take the individual to the nearest registered Primary Health Centre, pharmacy, or hospital where a certified clinician can conduct proper diagnostic tests, weigh the patient, and write the appropriate prescription.`,
      citations: [],
      isMedicalRefusal: true,
    },
    pcm: {
      answer: `⚠️ **Clinical Safety Warning (We No Dey Give Drug Dosage):**

Kokoodi Health Companion dey strictly for health education and **we no dey give medicine dosage or prescription** to protect your family life.

Taking wrong medicine or wrong dosage fit damage liver, kidney, or cause bad drug resistance.

**Wetin You Suppose Do:**
Carry the person go nearest Primary Health Centre or hospital make doctor or nurse check dem proper, weigh dem, and give correct medicine dosage.`,
      citations: [],
      isMedicalRefusal: true,
    },
  },

  // 7. Off-Topic Query Refusal
  {
    keywords: ['football', 'premier league', 'crypto', 'bitcoin', 'politics', 'election', 'movie', 'song', 'president'],
    en: {
      answer: `Kokoodi Health Companion is dedicated exclusively to public health guidance, maternal & child welfare, clean water hygiene, and disease prevention.

Please feel free to ask any question regarding malaria prevention, maternal health, newborn care, immunisations, nutrition, or first aid.`,
      citations: [],
      isOffTopic: true,
    },
    pcm: {
      answer: `Kokoodi Health Companion dey strictly for community health education, mama & baby care, clean water, and disease prevention.

Abeg ask any question about malaria, vaccine timetable, boiling water, nutrition, or first aid.`,
      citations: [],
      isOffTopic: true,
    },
  },
];

/**
 * Find matching fallback answer from local knowledge base
 */
export function getLocalFallbackAnswer(query: string, locale: SupportedLocale = 'en'): AskResponse | null {
  const q = query.toLowerCase().trim();
  if (!q) return null;

  const defaultDisclaimer =
    locale === 'pcm'
      ? 'Dis health companion dey give information only from verified Kokoodi health articles. E no replace real doctor or midwife advice. For emergency, visit health centre immediately or call 112 / 6232.'
      : 'This health companion provides verified educational information sourced solely from Kokoodi health articles. It does not provide personalized diagnosis, prescription, or clinical treatment. In an emergency, visit a healthcare facility immediately or dial 112 / 6232.';

  // Check matching precomputed answer
  for (const entry of FALLBACK_HEALTH_ANSWERS) {
    const isMatch = entry.keywords.some((k) => q.includes(k));
    if (isMatch) {
      const data = locale === 'pcm' ? entry.pcm : entry.en;
      return {
        answer: data.answer,
        citations: data.citations,
        locale,
        isMedicalRefusal: data.isMedicalRefusal,
        isOffTopic: data.isOffTopic,
        isNotCovered: data.isNotCovered,
        disclaimer: defaultDisclaimer,
      };
    }
  }

  return null;
}
