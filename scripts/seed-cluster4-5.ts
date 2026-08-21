import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const articles = [
  // ══════════════════════════════════════════════════════════════════════════════
  // CLUSTER 4: HUTA CULTURE & PREPARATION
  // Pillar: what-is-a-huta-german-dog-daycare-guide
  // ══════════════════════════════════════════════════════════════════════════════

  {
    slug: "dog-daycare-trial-day-probetag-what-to-expect",
    title: "Dog Daycare Trial Day (Probetag) in Germany: What to Expect & How to Prepare",
    excerpt: "A Probetag (trial day) is mandatory before enrolling in most German HuTas. Learn what handlers evaluate, how to prepare your dog, and what happens during the 2–4 hour evaluation session.",
    featuredImage: "/images/articles/dog-daycare-trial-day-probetag.svg",
    seoTitle: "Dog Daycare Trial Day (Probetag) in Germany: What to Expect",
    seoDescription: "What happens during a German HuTa trial day (Probetag)? Step-by-step guide covering handler evaluation, dog preparation tips, pack introduction & acclimation timeline.",
    body: `A **Probetag** (trial day) is a mandatory 2-to-4-hour evaluation session that nearly every certified German HuTa requires before accepting a new dog. During the Probetag, trained handlers assess your dog's temperament, social skills, and stress response in a controlled group setting. Roughly **90% of German daycares** refuse enrollment without a successful trial day.

The Probetag is not a test your dog can "fail"—it is an assessment to determine whether group daycare is the right fit for your individual dog's temperament and needs.

---

## What Happens During a Probetag?

### Phase 1: Owner Interview (15–20 minutes)

Before you leave, the head trainer (*Teamleiter*) will ask you about:
- **Your dog's daily routine:** feeding times, walk frequency, sleep patterns
- **Temperament and triggers:** fear of loud noises, reactivity to specific breeds, resource guarding tendencies
- **Medical history:** allergies, joint issues, medications, castration status
- **Previous daycare or group experience**

### Phase 2: Solo Assessment (30–60 minutes)

You leave, and handlers begin a controlled introduction:
1. **One-on-one with a calm, neutral dog:** A socially confident, senior dog is introduced in a neutral space. Handlers watch for relaxed body language (play bows, loose tail wag) vs. stiff posture, growling, or avoidance.
2. **Expanded small group (3–4 dogs):** If the first introduction goes well, 2–3 more dogs are added gradually. Handlers monitor for pack dynamics: does your dog defer to others? Share space? Seek human comfort?
3. **Rest period test:** Your dog is guided to a quiet rest zone to see if they can settle in an enclosed space with other dogs nearby.

### Phase 3: Trainer Feedback (10–15 minutes)

When you return, the trainer provides a verbal assessment covering:
- **Social compatibility:** Does your dog integrate into group play or prefer 1-on-1 interaction?
- **Stress indicators:** Did your dog show calming signals (lip licking, yawning, shaking off) or escalation signals (stiffening, whale eye, growling)?
- **Recommendation:** Full-day group care, half-day group care, small-group only, or (in rare cases) a recommendation for private care instead.

---

## How to Prepare Your Dog for the Probetag

### Before the Trial Day
- **Exercise lightly that morning:** A 20–30 minute walk to burn edge energy, but do not exhaust your dog—they need energy to engage socially.
- **Feed a half-portion breakfast:** A full stomach combined with stress can cause nausea. Light feeding prevents discomfort.
- **Bring familiar items:** A blanket or toy with your scent can help your dog decompress in rest zones.
- **Vaccination proof ready:** Have your EU Pet Passport (*Impfpass*) or vaccination booklet on hand. See [Vaccination Requirements for German Daycare](/en/articles/dog-daycare-vaccination-requirements-germany).

### During Drop-Off
- **Stay calm and brief:** Dogs mirror owner anxiety. A quick, cheerful goodbye ("See you later!") with no prolonged emotional farewells works best.
- **Do not return if your dog whines:** It is normal for dogs to vocalize for 5–15 minutes after you leave. Returning reinforces the whining behavior.

### After Pickup
- **Expect tiredness:** Even a 3–4 hour trial is mentally exhausting. Your dog will likely sleep deeply that evening.
- **Watch for stress signals over 48 hours:** See [Is Dog Daycare Right for Your Dog?](/en/articles/is-dog-daycare-right-for-my-dog-germany) for a full stress signal checklist.

---

## What If the Probetag Does Not Go Well?

Not every dog is suited for group daycare, and that is perfectly normal. Common reasons a HuTa may recommend alternative care:

| Situation | HuTa Recommendation |
|---|---|
| Dog is fearful/avoidant of all group interaction | Private sitter or home-based care |
| Dog shows resource aggression (food, toys) | Small-group or individual training first |
| Intact male in high arousal state | Behavioral evaluation + possible castration discussion |
| Female in heat cycle | Return after cycle ends (3–4 weeks) |
| Dog is under 16 weeks / incomplete vaccines | Wait until primary vaccine series is complete |

If group daycare is not the right fit, explore alternatives in [Dog Daycare vs. Boarding vs. Private Sitter](/en/articles/dog-daycare-vs-boarding-vs-sitter-germany).

---

## Typical Acclimation Timeline (Eingewöhnung)

After a successful Probetag, most German HuTas follow a gradual acclimation model—similar to German kindergarten (*Kita*) settling:

| Week | Duration | Purpose |
|---|---|---|
| **Week 1** | 2–3 half-days (3–4 hours each) | Build trust, learn pack routine, bond with handlers |
| **Week 2** | 3–4 half-days or 2 full days | Expand social interaction, increase stamina |
| **Week 3** | 3–5 full days | Full working-day integration |

For a complete overview of HuTa operations and daily schedules, see [What is a HuTa? German Daycare Culture & Requirements](/en/articles/what-is-a-huta-german-dog-daycare-guide).

---

## Find a Daycare That Offers Probetag Near You

All verified listings in our directory include trial day availability information. [Search dog daycares in your city](/en/directory).`
  },

  {
    slug: "dog-daycare-vaccination-requirements-germany",
    title: "Dog Daycare Vaccination Requirements in Germany: HuTa Impfpass Checklist",
    excerpt: "German HuTas require rabies, SHPPi core, leptospirosis, and kennel cough (Bordetella) vaccinations. Complete Impfpass checklist with timing, boosters & EU Pet Passport requirements.",
    featuredImage: "/images/articles/dog-daycare-vaccination-requirements-germany.svg",
    seoTitle: "Dog Daycare Vaccination Requirements Germany (HuTa Impfpass)",
    seoDescription: "Which vaccinations do German dog daycares require? Complete HuTa Impfpass checklist: rabies, SHPPi, leptospirosis, kennel cough (Bordetella), timing & EU Pet Passport.",
    body: `Every certified German dog daycare (**HuTa**) requires proof of up-to-date vaccinations before admitting your dog. Because dogs interact closely off-leash in shared indoor and outdoor spaces, vaccination requirements protect the entire pack from infectious disease outbreaks.

The four mandatory vaccinations for German HuTa enrollment are **rabies**, **SHPPi core combo** (distemper, hepatitis, parvovirus, parainfluenza), **leptospirosis**, and **kennel cough (Bordetella)**. Your dog's **EU Pet Passport** (*EU-Heimtierausweis*) or vaccination booklet (*Impfpass*) must show current dates for all four.

---

## Mandatory Vaccination Checklist for German HuTas

| Vaccine | German Name | Frequency | Required By | Notes |
|---|---|---|---|---|
| **Rabies** | *Tollwut* | Every 1–3 years (per vaccine type) | EU Law + all HuTas | Legally mandatory across the EU |
| **Distemper** | *Staupe* | Every 3 years (core) | ~100% of HuTas | Part of SHPPi combo |
| **Hepatitis** | *Hepatitis contagiosa canis* | Every 3 years (core) | ~100% of HuTas | Part of SHPPi combo |
| **Parvovirus** | *Parvovirose* | Every 3 years (core) | ~100% of HuTas | Part of SHPPi combo |
| **Parainfluenza** | *Parainfluenza* | Every 3 years (core) | ~100% of HuTas | Part of SHPPi combo |
| **Leptospirosis** | *Leptospirose* | **Annually** | ~95% of HuTas | Bacterial; risk near water/mice |
| **Kennel Cough** | *Zwingerhusten (Bordetella)* | **Annually** | ~95% of HuTas | Intranasal or injectable |

---

## Kennel Cough (Bordetella): The HuTa-Specific Vaccine

Kennel cough (*Zwingerhusten*) is the most commonly **missed** vaccine by first-time HuTa enrollees. While rabies and SHPPi are standard for any dog, Bordetella is specifically required by group care environments because the bacteria spreads rapidly through shared airspace in indoor play areas.

### Two Administration Methods
- **Intranasal:** Drops applied into the nostrils. Takes effect within 48–72 hours. Mild sneezing or nasal discharge is normal for 1–2 days.
- **Injectable:** Standard injection. Takes 10–14 days for full immunity. No nasal side effects.

### Timing Matters
Most HuTas require the kennel cough vaccine to be administered **at least 7 days before the first Probetag** to ensure immunity before group exposure. Do not wait until the trial day.

---

## EU Pet Passport (*EU-Heimtierausweis*) Requirements

Your dog's vaccination record must be documented in an official **EU Pet Passport**, which includes:
- **Owner details** (name, address)
- **Dog identification** (microchip number, implantation date)
- **Rabies vaccination entry** (date, vaccine name, batch number, vet signature/stamp)
- **Additional vaccination entries** (SHPPi, Lepto, Bordetella)
- **Deworming treatment** (if applicable)

If your dog was vaccinated outside the EU, the vaccination record must be translated or accompanied by an official veterinary certificate. See [Bringing a Dog to Germany: Requirements](/en/articles/bringing-a-dog-to-germany-requirements-checklist).

---

## What If My Dog's Vaccines Have Expired?

| Scenario | Action Required |
|---|---|
| Rabies expired | Re-vaccinate + 21-day waiting period before HuTa admission |
| Leptospirosis > 12 months | Re-vaccinate; immunity considered lapsed after 12 months |
| Kennel Cough > 12 months | Re-vaccinate; 7-day waiting period before group exposure |
| SHPPi booster overdue | Consult vet for titer test or re-vaccination |

---

## Puppy Vaccination Schedule

Puppies cannot enter daycare until their primary vaccine series is complete. For puppy-specific readiness criteria, see [What Age Can Puppies Start Daycare?](/en/articles/puppy-dog-daycare-age-requirements-germany).

For all legal dog ownership requirements including insurance and registration, see [The Expat's Guide to German Dog Laws](/en/articles/dog-laws-in-germany-expat-guide).

Ready to find a daycare? [Browse verified facilities that list their vaccination requirements](/en/directory).`
  },

  {
    slug: "puppy-dog-daycare-age-requirements-germany",
    title: "What Age Can Puppies Start Dog Daycare in Germany? Minimum Age & Readiness Guide",
    excerpt: "Puppies can start German HuTa daycare at 16–20 weeks once primary vaccines are complete. Learn about the critical socialization window, breed-specific readiness, and gentle puppy group options.",
    featuredImage: "/images/articles/puppy-dog-daycare-age-germany.svg",
    seoTitle: "What Age Can Puppies Start Dog Daycare in Germany?",
    seoDescription: "Minimum age for puppy daycare in Germany? 16–20 weeks after primary vaccine series. Socialization window, breed-specific readiness, gentle puppy groups & HuTa enrollment guide.",
    body: `Most German HuTas accept puppies from **16 to 20 weeks of age** (4 to 5 months), provided their **primary vaccination series is complete** and documented in the EU Pet Passport. The timing matters because the final puppy vaccinations (particularly the second rabies shot) must be administered at least **21 days before group exposure** under EU regulation.

However, age alone does not determine readiness. A puppy's temperament, socialization history, and behavioral development are equally important factors that handlers assess during the mandatory **Probetag** (trial day).

---

## The Critical Socialization Window (8–16 Weeks)

The most important period for a puppy's social development is between **8 and 16 weeks of age**—before most HuTas will accept them. During this window, puppies are most receptive to new experiences, sounds, people, and other dogs.

### What to Do During 8–16 Weeks (Before Daycare)
- **Puppy school (*Welpenschule*):** Enroll in a local puppy school for controlled, vaccinated-group socialization. Most German veterinary practices and dog schools offer 6–8 week courses for €80–€150.
- **Controlled playdates:** Arrange 1-on-1 meetings with vaccinated, calm adult dogs.
- **Environmental exposure:** Expose your puppy to urban sounds (traffic, trams, crowds), different surfaces (gravel, metal, grass), and varied people (children, elderly, people with hats/umbrellas).
- **Handling practice:** Touch paws, ears, mouth daily to prepare for veterinary exams and daycare handling.

### What NOT to Do
- **Do not bring unvaccinated puppies to dog parks or public Hundeauslaufgebiete**—risk of parvovirus and distemper is high before full vaccination.
- **Do not force interactions** with fearful body language. Let the puppy set the pace.

---

## Puppy-Specific HuTa Programs

Many German HuTas offer dedicated **puppy groups** (*Welpengruppe*) separate from adult dog packs:

| Feature | Puppy Group | Standard Adult Group |
|---|---|---|
| **Age range** | 16 weeks – 6 months | 6 months+ |
| **Group size** | 3–6 puppies | 8–15 dogs |
| **Staff ratio** | 1 handler : 3–4 puppies | 1 handler : 8–12 dogs |
| **Play intensity** | Gentle, supervised | Full energy |
| **Rest enforcement** | Strict (every 30–45 min) | Every 60–90 min |
| **Price** | Same or +€3–5/day | Standard rate |

---

## Breed-Specific Considerations

| Breed Category | Typical Daycare Readiness | Notes |
|---|---|---|
| **Small breeds** (Chihuahua, Dachshund) | 16–18 weeks | Ensure group includes other small dogs |
| **Medium breeds** (Beagle, Cocker Spaniel) | 16–20 weeks | Standard timeline |
| **Large breeds** (Labrador, Golden Retriever) | 18–22 weeks | May need adult group earlier due to size |
| **Giant breeds** (Great Dane, Bernese) | 20–24 weeks | Slow skeletal development; avoid over-exercise |
| **Brachycephalic** (Pug, French Bulldog) | 18–22 weeks | Monitor breathing during play; heat sensitivity |

---

## When to Wait: Signs Your Puppy Is Not Ready

Even at 16+ weeks, some puppies need more time before group daycare:

- **Extreme fear of strangers or new environments** — More socialization needed before group exposure
- **Resource guarding of food or toys** — Training intervention recommended before daycare
- **Inability to settle without owner** — Separation practice needed (start with 5-minute absences, build up)
- **Incomplete vaccination series** — Wait until final shots + 21-day buffer

For general information on whether daycare suits your individual dog's temperament, see [Is Dog Daycare Right for Your Dog?](/en/articles/is-dog-daycare-right-for-my-dog-germany).

---

## Summary: Puppy Daycare Checklist

- [ ] Puppy is 16+ weeks old
- [ ] Primary vaccine series complete (documented in EU Pet Passport)
- [ ] Rabies vaccine administered 21+ days ago
- [ ] Kennel cough (Bordetella) vaccine administered 7+ days ago
- [ ] Microchip implanted and TASSO-registered
- [ ] Hundehaftpflicht insurance active
- [ ] Probetag scheduled at local HuTa

For vaccination details, see [Dog Daycare Vaccination Requirements in Germany](/en/articles/dog-daycare-vaccination-requirements-germany).

Ready to find a puppy-friendly HuTa? [Search verified daycares in your city](/en/directory).`
  },

  {
    slug: "dog-daycare-contract-checklist-germany-betreuungsvertrag",
    title: "Dog Daycare Contract in Germany (Betreuungsvertrag): What to Check Before Signing",
    excerpt: "German HuTa contracts (Betreuungsvertrag) contain key clauses on cancellation (Kündigung), sick day credits, liability waivers, and price escalation. Expat-friendly contract review checklist.",
    featuredImage: "/images/articles/dog-daycare-contract-checklist-germany.svg",
    seoTitle: "Dog Daycare Contract Germany: Betreuungsvertrag Checklist",
    seoDescription: "What to check before signing a German dog daycare contract (Betreuungsvertrag). Kündigung, sick day policy, liability clauses, price escalation & expat contract review guide.",
    body: `Before your dog's first full day at a German HuTa, you will sign a **Betreuungsvertrag** (care contract). This legal agreement defines the terms of the daycare arrangement—including pricing, cancellation, liability, and your obligations as the dog owner. Unlike informal pet-sitting arrangements, HuTa contracts are legally binding under German civil law (*BGB*).

For expat dog owners, the contract is typically in German. Understanding the key clauses before signing prevents unpleasant surprises.

---

## Essential Clauses in a German HuTa Contract

### 1. Cancellation Notice Period (*Kündigungsfrist*)

| Clause Type | Typical Terms | What to Watch For |
|---|---|---|
| **Standard notice** | 1–3 months to month-end | Some require 3 full calendar months (e.g., notice by Sept 30 for Dec 31 end) |
| **Minimum commitment** | 3–12 months | Avoid contracts with >6-month lock-in unless you are certain of your schedule |
| **Trial period** | 2–4 weeks with 14-day notice | Premium HuTas sometimes offer a trial period with reduced cancellation terms |

**Red flag:** Contracts requiring 6+ months minimum commitment with no trial period.

### 2. Sick Day & Vacation Credit Policy (*Krankheits- und Urlaubsregelung*)

This is the clause that most commonly surprises expat dog owners:

| Policy Type | Description | Financial Impact |
|---|---|---|
| **Full credit** | Days your dog is absent (sick/vacation) are not charged | Best option for owners |
| **Partial credit** | Sick days credited with veterinary certificate; vacation days not credited | Common standard |
| **No credit** | Monthly flat rate regardless of attendance | Expensive if you travel frequently |
| **Make-up days** | Missed days can be rescheduled within the same month | Flexible compromise |

**Red flag:** No-credit policies with no option for make-up days. This means you pay full price during summer vacations when your dog does not attend.

### 3. Liability Clause (*Haftungsausschluss*)

Most HuTa contracts include a **liability waiver** (*Haftungsausschluss*) that limits the facility's responsibility for:
- Minor injuries during supervised play (scratches, small nips)
- Pre-existing medical conditions triggered by activity
- Damage caused by your dog to other dogs or property

**What the clause should NOT exclude:**
- Gross negligence by staff (*grobe Fahrlässigkeit*)
- Injury caused by unsupervised dogs
- Failure to administer prescribed medication

### 4. Price Adjustment Clause (*Preisanpassungsklausel*)

Some contracts include a clause allowing the HuTa to increase rates during the contract period:
- **Fixed-price contracts:** Rate locked for 12 months — safest option
- **Index-linked:** Rate tied to consumer price index (*Verbraucherpreisindex*) — reasonable
- **Unilateral adjustment:** HuTa can raise rates with 4–6 weeks notice — unfavorable

### 5. Pickup & Drop-off Times (*Bring- und Abholzeiten*)

| Standard | Details |
|---|---|
| **Drop-off window** | 07:00–09:00 (varies by facility) |
| **Pickup window** | 16:30–18:30 (varies by facility) |
| **Late pickup penalty** | €10–€25 per started half-hour after closing time |
| **Emergency contact** | You must provide a reachable phone number during care hours |

---

## German Contract Vocabulary for Expats

| German Term | English Translation |
|---|---|
| *Betreuungsvertrag* | Care contract |
| *Kündigungsfrist* | Cancellation notice period |
| *Kündigungsfrist zum Monatsende* | Notice to end of month |
| *Mindestvertragslaufzeit* | Minimum contract duration |
| *Stundenpauschale* | Hourly flat rate |
| *Hundepfotenpauschale* | Per-dog flat rate (playful term) |
| *Haftungsausschluss* | Liability exclusion / waiver |
| *Preisanpassungsklausel* | Price adjustment clause |
| *Tierärztliche Bescheinigung* | Veterinary certificate |
| *Versicherungsnachweis* | Proof of insurance |

---

## Before You Sign: Quick Review Checklist

- [ ] Cancellation notice: Is it ≤ 3 months? Is there a trial period?
- [ ] Sick/vacation days: Are absences credited or do you pay regardless?
- [ ] Minimum commitment: ≤ 6 months for first-time enrollees?
- [ ] Liability clause: Does it exclude gross negligence by staff?
- [ ] Price clause: Is the rate fixed for 12 months?
- [ ] Insurance: Is Hundehaftpflicht explicitly required? (See [Dog Liability Insurance Guide](/en/articles/dog-liability-insurance-germany-hundehaftpflicht))
- [ ] Trial day: Is a Probetag included in the contract terms? (See [Trial Day Guide](/en/articles/dog-daycare-trial-day-probetag-what-to-expect))
- [ ] Feeding: Are you required to bring your dog's own food?

For a complete overview of HuTa operations, see [What is a HuTa?](/en/articles/what-is-a-huta-german-dog-daycare-guide).

Ready to compare daycares? [Browse verified listings with pricing details](/en/directory).`
  },

  {
    slug: "is-dog-daycare-right-for-my-dog-germany",
    title: "Is Dog Daycare Right for Your Dog? Stress Signals, Temperament Tests & Alternatives",
    excerpt: "Not every dog thrives in group daycare. Learn the stress signals to watch for after a German HuTa trial day, how to evaluate temperament fit, and when to choose private care instead.",
    featuredImage: "/images/articles/is-dog-daycare-right-for-my-dog.svg",
    seoTitle: "Is Dog Daycare Right for Your Dog? Stress Signals & Alternatives",
    seoDescription: "Not every dog suits group daycare. Post-trial-day stress signals, temperament evaluation criteria, when to choose private sitters over HuTa & behavioral red flags in Germany.",
    body: `Group dog daycare (*HuTa*) is an excellent solution for many working dog owners in Germany—but it is **not the right fit for every dog**. Some dogs thrive in pack environments, while others experience chronic stress, anxiety, or behavioral regression from daily group exposure. Recognizing the difference early protects your dog's wellbeing and prevents escalation.

German HuTas use a mandatory **Probetag** (trial day) to assess temperament compatibility. But the assessment does not end there—you should continue observing your dog's behavior for the **first 2–3 weeks** of regular attendance.

---

## Positive Signs: Your Dog Thrives at Daycare

| Indicator | What to Look For |
|---|---|
| **Eager entry** | Dog pulls toward the door, wags tail, greets handlers enthusiastically |
| **Relaxed return** | Dog comes home calm, content, slightly tired—not exhausted or wired |
| **Healthy appetite** | Dog eats normally before and after daycare |
| **Normal sleep** | Dog sleeps 12–14 hours that night (normal for active days) |
| **Play behavior** | Dog initiates play, uses play bows, takes breaks voluntarily |
| **Handler bonding** | Dog shows affection toward daycare staff over time |

---

## Stress Signals: Your Dog May Not Be Suited for Group Care

### During Daycare (Reported by Handlers)
- **Hiding or isolation:** Dog retreats to corners, under furniture, or behind handlers
- **Refusing food/treats:** A socially stressed dog often stops eating entirely
- **Excessive panting:** Panting without physical exertion signals anxiety
- **Hyper-vigilance:** Dog cannot rest, constantly scanning the environment
- **Whale eye:** Showing whites of eyes, stiff body, ears pinned back
- **Chronic lip-licking or yawning:** Displacement behaviors indicating discomfort

### After Pickup (48-Hour Observation Window)
- **Extreme exhaustion:** Sleeping 18+ hours after a half-day signals overload, not healthy tiredness
- **Behavioral changes at home:** Increased clinginess, refusal to eat, regression in house-training
- **Aggression escalation:** Snapping at family members, resource guarding, leash reactivity that was not present before
- **Physical symptoms:** Diarrhea, vomiting, or excessive shedding triggered by stress

### Red Flags Requiring Immediate Action
| Symptom | Action |
|---|---|
| Dog trembles or freezes at daycare entrance | Stop attendance; consult trainer |
| Growling or snapping at handlers during rest periods | Request small-group or private evaluation |
| Weight loss over 2+ weeks | Veterinary check + daycare reassessment |
| Self-harm (excessive licking, tail chasing) | Immediate withdrawal; behavioral vet consultation |

---

## The 3-Week Evaluation Method

German dog behaviorists recommend a **3-week evaluation window** before making a final daycare decision:

| Week | What to Monitor |
|---|---|
| **Week 1** | Entry behavior, handler feedback, evening tiredness level |
| **Week 2** | Home behavior changes, appetite, sleep quality, social dynamics |
| **Week 3** | Long-term pattern: Is behavior stable, improving, or declining? |

**Rule of thumb:** If your dog shows persistent stress signals in weeks 2 and 3, group daycare is likely not the right care model.

---

## Alternative Care Options for Non-Daycare Dogs

If your dog does not thrive in group daycare, Germany offers several high-quality alternatives:

### 1. Private Dog Sitter (*Hundesitter*)
- **Best for:** Reactive, elderly, anxious, or dog-aggressive dogs
- **Cost:** €15–€25/hour or €40–€70/day
- **Advantage:** 1-on-1 attention, your dog's own home environment
- **Tax benefit:** 100% deductible under § 35a EStG for in-home care

### 2. Small-Group Home Daycare
- **Best for:** Dogs that enjoy some socialization but are overwhelmed by large packs
- **Cost:** €20–€35/day
- **Advantage:** 3–5 dogs maximum, home environment, more individual attention

### 3. Dog Walker (*Gassigeher*)
- **Best for:** Dogs that need exercise but prefer their own territory
- **Cost:** €15–€25/hour walk
- **Advantage:** Maintains routine, no pack dynamics

### 4. Dog-Friendly Office (*Bürohund*)
- **Best for:** Calm, well-socialized dogs that settle quietly
- **Cost:** Free (employer-dependent)

For a detailed comparison of all care formats, see [Dog Daycare vs. Boarding vs. Private Sitter](/en/articles/dog-daycare-vs-boarding-vs-sitter-germany).

---

## Summary: Should Your Dog Attend Daycare?

| Dog Profile | Recommendation |
|---|---|
| Social, high-energy, dog-friendly | ✅ Group daycare is ideal |
| Calm, enjoys some socialization | ✅ Small-group or half-day daycare |
| Fearful of new dogs, prefers solitude | ❌ Private sitter recommended |
| Reactive or dog-aggressive | ❌ Private sitter + behavioral trainer |
| Senior dog with mobility issues | ❌ Private sitter or home-based care |
| Puppy (16–20 weeks) | ✅ Puppy-specific group (Welpengruppe) |

For trial day preparation tips, see [Dog Daycare Trial Day (Probetag): What to Expect](/en/articles/dog-daycare-trial-day-probetag-what-to-expect).

Ready to find the right care model? [Search verified facilities in our directory](/en/directory).`
  },

  // ══════════════════════════════════════════════════════════════════════════════
  // CLUSTER 5: CARE FORMATS COMPARISON
  // Pillar: dog-daycare-vs-boarding-vs-sitter-germany
  // ══════════════════════════════════════════════════════════════════════════════

  {
    slug: "dog-walking-services-germany-rates-and-tips",
    title: "Dog Walking Services in Germany (Gassigeher): Rates, Apps & How to Vet a Walker",
    excerpt: "Professional dog walkers in Germany charge €15–€25/hour for group walks and €25–€40 for solo walks. Compare Rover, Wuffel & local Gassigeher platforms, plus § 35a EStG tax deduction rules.",
    featuredImage: "/images/articles/dog-walking-services-germany.svg",
    seoTitle: "Dog Walking Services in Germany: Rates, Apps & Tax Deductions",
    seoDescription: "How much do dog walkers (Gassigeher) cost in Germany? Solo vs group walk rates, Rover & Wuffel app comparison, vetting tips & § 35a tax deduction for dog walking services.",
    body: `A professional dog walker (*Gassigeher*) provides midday exercise for dogs whose owners work full-time or have long commutes. In Germany, group walks cost **€15–€22 per hour**, while solo walks range from **€25–€40 per hour**. Dog walking is a practical alternative to full-day daycare for dogs that are older, reactive, or simply prefer their own territory.

Unlike daycare, dog walking services that take place in your home or start from your residence are **100% deductible** under § 35a EStG as a household-related service.

---

## Dog Walking Rates in Germany

| Service Type | Duration | Average Cost | Notes |
|---|---|---|---|
| **Group walk (Gruppenspaziergang)** | 60 min | €15–€22 | 3–6 dogs, socialized pack |
| **Solo walk (Einzelspaziergang)** | 60 min | €25–€40 | 1-on-1, personalized route |
| **Midday check-in (Mittagsspaziergang)** | 30 min | €12–€18 | Quick bathroom break + short walk |
| **Puppy visit (Welpenbesuch)** | 30 min | €15–€25 | Play, socialization, house-training support |
| **Multi-dog household** | 60 min | +€5–€10/dog | Additional charge per extra dog |
| **Weekend/evening surcharge** | Any | +€5–€10 | Premium for non-standard hours |

### City-Specific Rate Variations

| City | Group Walk (1hr) | Solo Walk (1hr) |
|---|---|---|
| **Berlin** | €15–€20 | €25–€35 |
| **Munich** | €18–€25 | €30–€45 |
| **Frankfurt** | €16–€22 | €28–€40 |
| **Hamburg** | €15–€20 | €25–€35 |
| **Cologne** | €14–€19 | €22–€32 |

---

## Dog Walking Platforms & Apps in Germany

| Platform | Coverage | Solo Walk | Group Walk | Booking | English Support |
|---|---|---|---|---|---|
| **Rover** | Major cities | ✅ | ✅ | App/Website | ✅ Full English |
| **Wuffel** | Germany-wide | ✅ | ✅ | App | ❌ German |
| **Gudog** | Major cities | ✅ | ✅ | App/Website | ✅ Partial |
| **Helpling** | Germany-wide | ✅ | ❌ | Website | ✅ Full English |
| **Local Facebook groups** | City-specific | ✅ | ✅ | Direct contact | Varies |

**Tip for expats:** Rover offers the most English-friendly interface and includes liability insurance coverage for bookings made through the platform.

---

## How to Vet a Dog Walker in Germany

### Questions to Ask Before Booking
1. **Do you have Hundehaftpflicht insurance?** — Essential; non-negotiable. See [Dog Liability Insurance Guide](/en/articles/dog-liability-insurance-germany-hundehaftpflicht).
2. **Do you walk dogs off-leash?** — If yes, verify recall reliability and local leash laws.
3. **How many dogs do you walk simultaneously?** — Group size >6 can be risky for reactive dogs.
4. **What is your emergency protocol?** — Professional walkers carry a first-aid kit and have a vet contact list.
5. **Can you provide references?** — Ask for 2–3 current client contacts.

### Red Flags
- No insurance documentation
- Unwilling to do a meet-and-greet before first walk
- Walking more than 8 dogs simultaneously
- No backup plan for illness or emergencies

---

## § 35a EStG Tax Deduction for Dog Walking

Dog walking services that take place **at your residence or start from your home** qualify as household-related services (*haushaltsnahe Dienstleistungen*) under § 35a EStG:

- **Deduction rate:** 20% of labor costs
- **Maximum annual deduction:** €4,000
- **Requirement:** Payment via bank transfer (*Überweisung*), never cash
- **Invoice requirement:** Labor costs must be itemized separately from travel expenses

For complete tax deduction details, see [The Cost of Dog Daycare in Germany](/en/articles/cost-of-dog-daycare-in-germany-pricing-guide-taxes).

---

## Dog Walking vs. Daycare: When to Choose Walking

| Situation | Dog Walking | Daycare |
|---|---|---|
| Dog is senior or low-energy | ✅ Ideal | ❌ Too exhausting |
| Dog is reactive to other dogs | ✅ Solo walk | ❌ Group stress |
| You work from home but need a break | ✅ Midday walk | ❌ Unnecessary full day |
| Dog is high-energy and social | ❌ Not enough stimulation | ✅ Ideal |
| Budget is tight | ✅ €15–€25/day | ❌ €25–€55/day |

For a full comparison of all care formats, see [Dog Daycare vs. Boarding vs. Private Sitter](/en/articles/dog-daycare-vs-boarding-vs-sitter-germany).

Find dog walkers and daycares near you: [Browse our directory](/en/directory).`
  },

  {
    slug: "dog-boarding-hundepension-germany-guide",
    title: "Dog Boarding in Germany (Hundepension): Overnight Rates, Booking & Certification Guide",
    excerpt: "German Hundepensions charge €35–€75 per night for overnight dog boarding. Holiday booking timelines, § 11 TierSchG certification, and what to check before leaving your dog for vacation.",
    featuredImage: "/images/articles/dog-boarding-hundepension-germany.svg",
    seoTitle: "Dog Boarding Germany (Hundepension): Rates, Booking & Guide",
    seoDescription: "Complete guide to German dog boarding kennels (Hundepension). Overnight rates €35–€75, peak season booking tips, § 11 TierSchG certification check & vacation prep checklist.",
    body: `A **Hundepension** (dog boarding kennel) in Germany provides 24-hour overnight care for dogs while their owners are on vacation, traveling for business, or facing an emergency. Overnight boarding costs range from **€35 to €75 per night**, with premium facilities (*Hundehotels*) charging up to **€100+ per night** for private suites with webcam access.

Unlike dog daycare (*HuTa*), which operates during daytime working hours only, Hundepensions are designed for **multi-day stays** ranging from a single overnight to several weeks.

---

## Dog Boarding Rates in Germany

| Facility Type | Nightly Rate | Includes | Best For |
|---|---|---|---|
| **Standard Hundepension** | €35–€50/night | Basic kennel, 2–3 walks/day, feeding | Budget-conscious, short trips |
| **Mid-range boarding** | €50–€65/night | Private room, group play, enrichment activities | Standard vacations (1–2 weeks) |
| **Premium Hundehotel** | €65–€100+/night | Private suite, webcam, 1-on-1 attention, grooming | Anxious dogs, extended stays |
| **Farm-based boarding (Bauernhof)** | €30–€45/night | Large outdoor space, rural setting, natural environment | High-energy breeds, nature lovers |

### Additional Costs to Budget

| Service | Typical Cost |
|---|---|
| Holiday surcharge (*Feiertagszuschlag*) | +€5–€15/night |
| Medication administration | +€2–€5/day |
| Special dietary preparation | +€3–€5/day |
| Extra walks or individual play | +€5–€10/session |
| Pickup/drop-off shuttle | +€10–€25/trip |
| Grooming during stay | €30–€60 |

---

## Holiday Booking Timeline: When to Reserve

German Hundepensions book out **months in advance** during school holiday periods (*Schulferien*):

| Holiday Period | Typical Dates | Book By |
|---|---|---|
| **Easter (Ostern)** | March/April | January |
| **Whitsun (Pfingsten)** | May/June | March |
| **Summer (Sommerferien)** | June–September (varies by state) | **February–March** |
| **Christmas (Weihnachten)** | December 20–January 5 | **September** |
| **Autumn (Herbstferien)** | October (varies by state) | August |

**Red flag:** If a Hundepension has immediate availability during Christmas or summer holidays, it may indicate low demand (quality concern) or recent cancellations (check reviews).

---

## § 11 TierSchG Certification: What to Check

Every commercial Hundepension in Germany requires a permit under **§ 11 of the German Animal Welfare Act** (*Tierschutzgesetz*), issued by the local Veterinary Office (*Veterinäramt*). This certification ensures:

- Minimum space requirements per dog (indoor + outdoor)
- Staff qualifications in animal welfare
- Emergency veterinary protocols
- Hygiene and disease prevention standards
- Record-keeping for each animal

**Always ask to see the § 11 TierSchG certificate** before booking. A legitimate facility will display it prominently or provide it upon request.

For detailed legal requirements, see [What is a HuTa? German Daycare Culture](/en/articles/what-is-a-huta-german-dog-daycare-guide).

---

## Pre-Boarding Checklist for Your Dog

### Documents to Provide
- [ ] EU Pet Passport (*Impfpass*) with current vaccinations
- [ ] Proof of Hundehaftpflicht insurance
- [ ] Written feeding instructions (brand, portion size, schedule)
- [ ] Medication instructions (if applicable, with vet dosage notes)
- [ ] Emergency contact number (yours + a local German contact)

### What to Pack for Your Dog
- [ ] Familiar blanket or bed with your scent
- [ ] Favorite toy (non-squeaky to avoid conflict)
- [ ] Enough food for the entire stay + 2 extra days buffer
- [ ] Collar with ID tag + Steuermarke
- [ ] Leash

### Vaccination Requirements
All Hundepensions require the same core vaccinations as HuTas: rabies, SHPPi, leptospirosis, and kennel cough. See [Vaccination Requirements for German Daycare](/en/articles/dog-daycare-vaccination-requirements-germany).

---

## Hundepension vs. HuTa: Key Differences

| Feature | Hundepension (Boarding) | HuTa (Daycare) |
|---|---|---|
| **Hours** | 24-hour (overnight) | Daytime only (07:00–18:30) |
| **Purpose** | Vacation / travel | Daily work routine |
| **Average cost** | €35–€75/night | €25–€55/day |
| **Typical stay** | 3–14 nights | Recurring weekdays |
| **Peak season** | Holidays (book 6–9 months ahead) | Year-round (1–3 month waitlist) |
| **§ 11 TierSchG required?** | Yes | Yes |

For a complete care format comparison, see [Dog Daycare vs. Boarding vs. Private Sitter](/en/articles/dog-daycare-vs-boarding-vs-sitter-germany).

Find Hundepensions near you: [Browse verified boarding facilities in our directory](/en/directory).`
  },

  {
    slug: "private-dog-sitter-germany-rates-apps-tax",
    title: "Private Dog Sitter in Germany: Rates, Rover vs. Local Sitters, Contracts & Tax Deductions",
    excerpt: "Private dog sitters in Germany charge €15–€25/hour or €40–€70/day. In-home care is 100% tax-deductible under § 35a EStG. Compare Rover, local sitters, and vetting checklists.",
    featuredImage: "/images/articles/private-dog-sitter-germany.svg",
    seoTitle: "Private Dog Sitter Germany: Rates, Apps & § 35a Tax Deduction",
    seoDescription: "Hire a private dog sitter (Hundesitter) in Germany. Rates €15–€25/hr, Rover vs local platforms, vetting checklist, contracts & 100% § 35a EStG tax deduction for in-home care.",
    body: `A private dog sitter (*Hundesitter*) provides personalized 1-on-1 care either at your home or theirs. In Germany, hourly rates range from **€15 to €25 per hour**, with full-day stays costing **€40 to €70 per day**. Private sitters are the ideal care solution for dogs that are reactive, elderly, anxious, or simply do not thrive in group environments.

The major financial advantage: **in-home private dog sitting is 100% tax-deductible** under § 35a EStG as a household-related service (*haushaltsnahe Dienstleistung*), making it the most tax-efficient care option in Germany.

---

## Private Dog Sitter Rates in Germany

| Service Type | Duration | Average Cost | Tax Deductible? |
|---|---|---|---|
| **Hourly home visit** | 1 hour | €15–€25 | ✅ Yes (in-home) |
| **Half-day sitter** | 4–5 hours | €30–€45 | ✅ Yes (in-home) |
| **Full-day sitter** | 8–10 hours | €40–€70 | ✅ Yes (in-home) |
| **Overnight stay at your home** | 12–14 hours | €50–€80 | ✅ Yes (in-home) |
| **Multi-day at sitter's home** | 24 hours/day | €35–€60/day | ❌ No (not in-home) |
| **Puppy-specific sitting** | Per hour | €18–€30 | ✅ Yes |

---

## Finding a Private Dog Sitter: Platforms vs. Local

### Online Platforms

| Platform | Coverage | English UI | Insurance | Booking Fee |
|---|---|---|---|---|
| **Rover** | Major cities | ✅ Full | ✅ Included | 15–20% service fee |
| **Gudog** | Major cities | ✅ Partial | ✅ Included | 10–15% service fee |
| **Wuffel** | Germany-wide | ❌ German | ❌ Not included | Free |
| **Pawshake** | Major cities | ✅ Full | ✅ Included | 15% service fee |

### Local Alternatives
- **Schwarzes Brett** (community bulletin boards) at veterinary practices, pet shops, and dog schools
- **Facebook groups:** Search for "[Your City] Hundesitter" or "[Your City] Dog Sitter"
- **University job boards:** Veterinary and animal science students often offer sitting services
- **Neighborhood apps:** Nebenan.de for local recommendations

**Tip for expats:** Rover offers the most English-friendly experience with built-in insurance coverage and verified reviews. However, local sitters found through veterinary recommendations are often 20–30% cheaper and offer more flexible scheduling.

---

## How to Vet a Private Dog Sitter

### Essential Questions
1. **Do you have Hundehaftpflicht insurance?** — Non-negotiable. See [Dog Liability Insurance Guide](/en/articles/dog-liability-insurance-germany-hundehaftpflicht).
2. **Do you have first-aid training for dogs?** — Look for *Erste-Hilfe-Kurs für Hunde* certification.
3. **How many other pets are in your home?** — If hosting at their place, ensure compatible temperament.
4. **What is your cancellation policy?** — Standard: 48 hours for a full refund.
5. **Can you provide references?** — Ask for 2–3 current or past client contacts.

### Meet & Greet Protocol
Always schedule a **meet-and-greet** (*Kennenlerntermin*) before the first booking:
- Observe how the sitter interacts with your dog
- Watch your dog's body language (relaxed vs. tense)
- Walk through your home together to show routines, feeding station, emergency supplies
- Exchange phone numbers and set up a WhatsApp update schedule

---

## § 35a EStG: Full Tax Deduction for In-Home Dog Sitting

In-home dog sitting qualifies as a **household-related service** (*haushaltsnahe Dienstleistung*) under § 35a Abs. 2 EStG:

| Rule | Requirement |
|---|---|
| **Deduction rate** | 20% of labor costs |
| **Maximum annual deduction** | €4,000 |
| **Location requirement** | Care must take place **at your residence** |
| **Payment method** | Bank transfer only (*Überweisung*) — no cash |
| **Invoice requirement** | Labor costs itemized separately |
| **Documentation** | Keep invoice + bank statement for tax return |

**Important:** If the sitter hosts your dog **at their home**, the service is generally **not deductible** under § 35a EStG because it does not occur at your household. Always prefer in-home sitting for tax optimization.

For complete tax deduction details, see [The Cost of Dog Daycare in Germany](/en/articles/cost-of-dog-daycare-in-germany-pricing-guide-taxes).

---

## When to Choose a Private Sitter Over Daycare

| Dog Profile | Private Sitter | Daycare |
|---|---|---|
| Dog-reactive or aggressive | ✅ Best option | ❌ Group risk |
| Senior dog (10+ years) | ✅ Gentle, quiet care | ❌ Too stimulating |
| Puppy (8–16 weeks, pre-vaccine) | ✅ Safe socialization | ❌ Too young |
| Anxious or fearful temperament | ✅ 1-on-1 comfort | ❌ Overwhelming |
| High-energy, social dog | ❌ Not enough stimulation | ✅ Ideal |
| Owner prefers tax deduction | ✅ 100% deductible (in-home) | ⚠️ Conditional |

For a full comparison, see [Dog Daycare vs. Boarding vs. Private Sitter](/en/articles/dog-daycare-vs-boarding-vs-sitter-germany).

Find sitters and daycares near you: [Browse our directory](/en/directory).`
  },

  {
    slug: "dog-friendly-offices-germany-rules-and-alternatives",
    title: "Dog-Friendly Offices in Germany: Legal Rules, Employer Policies & Daycare Alternatives",
    excerpt: "There is no legal right to bring a dog to work in Germany. Dog-friendly offices require employer agreement (Betriebsvereinbarung). Learn the rules, rising trends, and daycare as the practical alternative.",
    featuredImage: "/images/articles/dog-friendly-offices-germany.svg",
    seoTitle: "Dog-Friendly Offices in Germany: Legal Rules & Alternatives",
    seoDescription: "Can you bring your dog to work in Germany? No legal right exists. Employer Betriebsvereinbarung rules, rising dog-friendly office trends & HuTa daycare as the practical alternative.",
    body: `There is **no legal right** (*kein gesetzlicher Anspruch*) to bring your dog to work in Germany. Unlike some progressive workplace policies in Scandinavian countries, German labor law leaves the decision entirely to the employer. Dog-friendly office policies require a formal **Betriebsvereinbarung** (works council agreement) or explicit employer consent, and can be revoked at any time if colleague objections arise.

Despite this, the trend toward dog-friendly workplaces is growing rapidly in Germany—particularly in Berlin, Munich, and Hamburg startup ecosystems, where **30% or more** of tech companies now permit dogs in the office.

---

## The Legal Framework: No Right, Employer Decides

| Legal Question | Answer |
|---|---|
| **Is there a law granting office dog access?** | No — German labor law (*Arbeitsrecht*) contains no such provision |
| **Can an employer allow dogs?** | Yes — at their discretion, often via Betriebsvereinbarung |
| **Can colleagues block office dogs?** | Yes — allergy sufferers or cynophobes can raise objections |
| **Is the employer liable if the dog bites a colleague?** | Yes — under § 833 BGB strict liability, plus potential workplace safety violations |
| **Does the dog need insurance?** | Yes — Hundehaftpflicht must cover workplace incidents |

---

## What a Betriebsvereinbarung (Office Dog Policy) Typically Covers

A formal German office dog agreement usually addresses:

1. **Dog requirements:** Vaccination proof, Hundehaftpflicht insurance, behavioral assessment, castration policy
2. **Designated areas:** Dogs allowed in open-plan offices, meeting rooms, or restricted to specific floors
3. **Leash and crate rules:** Whether dogs must be leashed at desks or can roam freely
4. **Hygiene standards:** Waste cleanup, designated outdoor relief areas, air quality for allergic colleagues
5. **Conflict resolution:** Process for handling complaints from non-dog-owning colleagues
6. **Revocation clause:** Employer can revoke permission with 2–4 weeks notice

---

## German Cities with the Most Dog-Friendly Offices

| City | Trend | Top Industries |
|---|---|---|
| **Berlin** | ⭐⭐⭐⭐⭐ | Startups, tech, creative agencies, co-working spaces |
| **Munich** | ⭐⭐⭐⭐ | Tech, automotive (select offices), design studios |
| **Hamburg** | ⭐⭐⭐⭐ | Media, marketing, logistics startups |
| **Frankfurt** | ⭐⭐⭐ | FinTech, consulting (limited in traditional banking) |
| **Cologne** | ⭐⭐⭐ | Media, advertising, e-commerce |

---

## When Dog-Friendly Offices Are NOT the Right Choice

Even if your employer allows dogs, the office environment may not suit your individual dog:

| Situation | Problem | Better Alternative |
|---|---|---|
| Dog barks at strangers entering the office | Disrupts meetings and calls | Half-day HuTa + afternoon office |
| Dog cannot settle for 8+ hours at a desk | Restlessness, whining, pacing | Morning HuTa, afternoon home |
| Multiple dogs in the office create tension | Aggression risk, productivity loss | Separate HuTa arrangements |
| Open-plan office with high foot traffic | Overstimulation, leash anxiety | Private office or home day |
| Colleague has a confirmed allergy | Medical accommodation trumps dog policy | HuTa or private sitter |

---

## The Practical Alternative: HuTa as Your "Office Dog Solution"

For most full-time office workers in Germany, a certified HuTa is the more reliable and legally straightforward solution:

| Factor | Dog-Friendly Office | HuTa Daycare |
|---|---|---|
| **Legal certainty** | Employer can revoke anytime | Contractually guaranteed |
| **Socialization** | Limited to 1–3 office dogs | Structured pack play with 8–15 dogs |
| **Exercise** | Minimal (under-desk rest) | Active play, walks, agility |
| **Supervision** | You (while trying to work) | Professional handlers |
| **Cost** | Free | €25–€55/day (tax-deductible) |
| **Reliability** | Depends on employer mood | Year-round, contractually committed |

For daycare costs and tax deduction strategies, see [The Cost of Dog Daycare in Germany](/en/articles/cost-of-dog-daycare-in-germany-pricing-guide-taxes).

---

## Summary: Office Dog Decision Framework

| Your Situation | Recommendation |
|---|---|
| Employer has a formal dog policy + your dog is calm | ✅ Bring to office |
| Employer allows dogs but your dog is high-energy | ⚠️ Morning HuTa + afternoon office |
| No employer policy exists | ❌ Request policy or use HuTa |
| Colleague has allergies | ❌ HuTa or private sitter |
| Your dog is anxious in new environments | ❌ Private sitter at home |

For a complete care format comparison, see [Dog Daycare vs. Boarding vs. Private Sitter](/en/articles/dog-daycare-vs-boarding-vs-sitter-germany).

Ready to find daycare for your workdays? [Search verified daycares near your office](/en/directory).`
  },
];

async function seedCluster4and5() {
  console.log("Seeding Cluster 4 + Cluster 5 articles (10 total)...");

  const admin = await prisma.user.findFirst({ where: { role: "owner" } });
  if (!admin) throw new Error("No admin user found.");

  const category = await prisma.category.findFirst({
    where: { type: "article", translations: { some: { slug: "dog-care-guides" } } },
  });
  if (!category) throw new Error("Category 'dog-care-guides' not found.");

  for (const art of articles) {
    console.log(`  ${art.slug}`);

    const existingTr = await prisma.contentTranslation.findUnique({
      where: { locale_slug: { locale: "en", slug: art.slug } },
    });

    let contentItemId: string;

    if (existingTr) {
      contentItemId = existingTr.contentItemId;
      await prisma.contentItem.update({
        where: { id: contentItemId },
        data: { status: "published", featuredImage: art.featuredImage, publishedAt: new Date("2026-08-21T12:00:00Z"), authorId: admin.id },
      });
      await prisma.contentTranslation.update({
        where: { id: existingTr.id },
        data: { title: art.title, excerpt: art.excerpt, body: art.body, status: "published" },
      });
    } else {
      const item = await prisma.contentItem.create({
        data: {
          type: "article",
          status: "published",
          authorId: admin.id,
          featuredImage: art.featuredImage,
          publishedAt: new Date("2026-08-21T12:00:00Z"),
          categories: { create: { categoryId: category.id } },
          translations: { create: { locale: "en", title: art.title, slug: art.slug, excerpt: art.excerpt, body: art.body, status: "published" } },
        },
      });
      contentItemId = item.id;
    }

    const existingSeo = await prisma.seoMetadata.findFirst({
      where: { entityType: "content", entityId: contentItemId, locale: "en" },
    });

    const seoData = { title: art.seoTitle, description: art.seoDescription };
    if (existingSeo) {
      await prisma.seoMetadata.update({ where: { id: existingSeo.id }, data: seoData });
    } else {
      await prisma.seoMetadata.create({ data: { entityType: "content", entityId: contentItemId, locale: "en", ...seoData } });
    }
  }

  console.log("✅ Successfully seeded 10 articles (Cluster 4 + 5)!");
}

seedCluster4and5()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
