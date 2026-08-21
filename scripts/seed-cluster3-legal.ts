import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const articles = [
  // ─── DOG TAX (HUNDESTEUER) ─────────────────────────────────────────────────────
  {
    slug: "dog-tax-in-germany-hundesteuer-expat-guide",
    title: "Dog Tax in Germany (Hundesteuer): Expat Guide to Rates, Registration & Fines",
    excerpt: "Germany's Hundesteuer is a mandatory annual municipal dog tax ranging from €50 to €180 per dog. Learn how to register at your Bürgeramt, get your Steuermarke, and avoid fines.",
    featuredImage: "/images/articles/dog-tax-germany-expat-guide.svg",
    seoTitle: "Dog Tax in Germany (Hundesteuer): Rates, Registration & Expat Guide",
    seoDescription: "Complete guide to Germany's mandatory Hundesteuer (dog tax). City-by-city rates, how to register at Bürgeramt, Steuermarke tag, and fines for non-registration.",
    body: `Germany levies a **mandatory annual municipal dog tax** (*Hundesteuer*) on all dog owners. The tax is administered by your local city or municipality (*Gemeinde*) and rates vary significantly—from **€50 to €180+ per year** depending on where you live. Failure to register your dog within the required timeframe can result in **back-payment demands and fines**.

Every dog owner in Germany must register their dog at the local **Bürgeramt** (citizens' office) or **Finanzamt** (tax office) within **2 to 4 weeks** of acquiring the pet or moving into a new municipality. Once registered, you receive a metal tax tag (**Steuermarke**) that your dog must wear on their collar in public.

---

## Hundesteuer Rates by Major German City

| City | First Dog (Annual) | Second Dog (Annual) | Dangerous Breed Surcharge |
|---|---|---|---|
| **Berlin** | €120 | €180 | No surcharge |
| **Munich (München)** | €100 | €100 | €800 (Listenhunde) |
| **Hamburg** | €90 | €90 | No surcharge |
| **Frankfurt am Main** | €102 | €180 | €900 (Listenhunde) |
| **Cologne (Köln)** | €156 | €264 | No surcharge |
| **Düsseldorf** | €96 | €160 | Variable |
| **Stuttgart** | €100 | €100 | Variable |
| **Leipzig** | €60 | €90 | No surcharge |
| **Dresden** | €50 | €75 | No surcharge |

*Note: Rural municipalities and smaller towns often charge significantly less—some as low as €30–€50/year.*

---

## How to Register Your Dog: Step-by-Step

### Step 1: Visit Your Local Bürgeramt
Bring the following documents:
- **Valid ID or residence registration** (*Anmeldung*)
- **Dog's microchip number** (15-digit ISO chip)
- **Proof of acquisition** (purchase contract, adoption papers, or previous city deregistration)

### Step 2: Complete the Registration Form (*Hundeanmeldung*)
The form asks for your dog's breed, age, chip number, castration status, and whether the dog falls under dangerous breed regulations (*Listenhunde*).

### Step 3: Pay the Annual Tax
Payment is typically via **SEPA direct debit** (*Lastschrift*) or bank transfer. Some cities offer quarterly or semi-annual payment schedules.

### Step 4: Receive Your Steuermarke
After payment, you receive a **metal year-tag** (*Steuermarke*) by mail. Your dog must wear this tag on their collar whenever in public. The tag color changes annually.

---

## Exemptions & Reduced Rates

Several categories of dog owners qualify for reduced or zero Hundesteuer:

| Exemption Category | Details |
|---|---|
| **Guide dogs** (*Blindenhunde*) | Fully exempt in all German states |
| **Service dogs** (*Assistenzhunde*) | Exempt in most municipalities |
| **Shelter dog adoption** | Some cities offer 1–2 year tax waivers for adopted Tierheim dogs |
| **Second dog surcharge** | Some cities (e.g., Munich) charge the same rate for additional dogs |
| **Low-income households** | Bürgergeld/Sozialhilfe recipients may apply for exemption |

---

## What Happens If You Don't Register?

Failing to register your dog is considered **tax evasion** (*Steuerhinterziehung*). Consequences include:
- **Back-payment demand** for all years since acquisition
- **Late payment penalty** (*Säumniszuschlag*) of 1% per month
- **Administrative fine** (*Bußgeld*) of €100–€500 in repeat cases

---

## How Hundesteuer Interacts with Other Dog Costs

The Hundesteuer is just one component of dog ownership costs in Germany. For a complete breakdown of monthly and annual costs—including daycare, insurance, and food—see [The Cost of Dog Daycare in Germany](/en/articles/cost-of-dog-daycare-in-germany-pricing-guide-taxes).

For mandatory insurance requirements that accompany Hundesteuer registration, see [Dog Liability Insurance in Germany](/en/articles/dog-liability-insurance-germany-hundehaftpflicht).

---

## Find Dog Daycare Near You

Once your dog is registered and insured, you're ready to explore professional daycare options. [Browse verified dog daycares across Germany in our directory](/en/directory).`
  },

  // ─── DOG LIABILITY INSURANCE (HUNDEHAFTPFLICHT) ────────────────────────────────
  {
    slug: "dog-liability-insurance-germany-hundehaftpflicht",
    title: "Dog Liability Insurance in Germany (Hundehaftpflicht): Mandatory Rules, Coverage & Providers",
    excerpt: "Hundehaftpflicht is Germany's mandatory dog liability insurance. Required in 6 federal states and by all HuTas. Covers €5M–€10M in damages from €35/year. Expat guide to providers & coverage.",
    featuredImage: "/images/articles/dog-liability-insurance-germany.svg",
    seoTitle: "Dog Liability Insurance Germany (Hundehaftpflicht): Coverage & Providers",
    seoDescription: "Complete guide to Hundehaftpflicht — Germany's dog liability insurance. Mandatory states, coverage minimums, provider comparison, costs from €35/year & expat application tips.",
    body: `Under **§ 833 of the German Civil Code (*BGB*)**, dog owners face **strict liability** (*Gefährdungshaftung*) for any damage caused by their dog. Unlike general negligence-based liability, you are financially responsible **regardless of fault**—even if your dog escaped without your knowledge.

**Dog liability insurance (*Hundehaftpflicht*)** covers third-party bodily injury, property damage, and financial losses caused by your dog. Policies cost between **€35 and €65 per year** and should provide a minimum of **€5 million to €10 million** in coverage.

---

## Is Hundehaftpflicht Mandatory in Germany?

### Mandatory in 6 Federal States (Bundesländer)

| State | Mandatory For | Minimum Coverage |
|---|---|---|
| **Berlin** | All dogs | €1 million |
| **Hamburg** | All dogs | €1 million |
| **Lower Saxony** (*Niedersachsen*) | All dogs | €500,000 |
| **Thuringia** (*Thüringen*) | All dogs | €500,000 |
| **Saxony-Anhalt** (*Sachsen-Anhalt*) | All dogs | €500,000 |
| **Schleswig-Holstein** | All dogs | €500,000 |

### Mandatory for Specific/Large Breeds in Other States

| State | Requirement |
|---|---|
| **North Rhine-Westphalia** | Dogs >20 kg or >40 cm shoulder height |
| **Bavaria** (*Bayern*) | Listenhunde breeds only |
| **Baden-Württemberg** | Listenhunde breeds only |
| **Hesse** (*Hessen*) | Listenhunde breeds only |

### Required by All HuTas Regardless of State

Every certified German dog daycare (**HuTa**) requires proof of active Hundehaftpflicht before admitting your dog. See [What is a HuTa? German Daycare Guide](/en/articles/what-is-a-huta-german-dog-daycare-guide).

---

## What Does Hundehaftpflicht Cover?

### Standard Coverage (Included in All Policies)
- **Third-party bodily injury** (*Personenschaden*): Medical costs, pain and suffering compensation
- **Third-party property damage** (*Sachschaden*): Broken items, damaged fences, scratched cars
- **Financial loss** (*Vermögensschaden*): Lost wages if a person is injured and unable to work

### Recommended Add-Ons (Extra €5–€15/year)
- **Key loss coverage** (*Schlüsselverlust*): If your dog swallows or loses a neighbor's key
- **Rental property damage** (*Mietsachschaden*): Damage to your landlord's property (flooring, doors, walls)
- **Dog-to-dog injury** (*Hundeschaden*): Veterinary costs if your dog injures another dog
- **Foreign travel coverage** (*Auslandsdeckung*): Coverage while traveling in EU countries

---

## Top Hundehaftpflicht Providers for Expats

| Provider | Annual Premium | Coverage Limit | English Support | Online Application |
|---|---|---|---|---|
| **Getsafe** | €35–€55 | €10 million | ✅ Full English app | ✅ |
| **FRIUP** | €42–€60 | €10 million | ✅ English website | ✅ |
| **Petprotect** | €45–€65 | €15 million | ❌ German only | ✅ |
| **Agila** | €38–€58 | €5 million | ❌ German only | ✅ |
| **Allianz** | €50–€70 | €10 million | ✅ English support | ✅ |

**Tip for expats:** Getsafe and FRIUP offer fully English-language digital applications via smartphone apps—no paper forms or German phone calls required.

---

## How to Apply as an Expat

1. **Have your dog's microchip number ready** (15-digit ISO number)
2. **Know your dog's breed, age, weight, and castration status**
3. **Choose a provider** (Getsafe or FRIUP for English-language support)
4. **Apply online** — most policies activate within 24 hours
5. **Download your insurance certificate** (*Versicherungsbescheinigung*) and present it to your HuTa during trial day

---

## Hundehaftpflicht vs. Private Liability Insurance

| Feature | Hundehaftpflicht | Private Haftpflicht |
|---|---|---|
| **Covers dog-caused damage?** | ✅ Yes | ❌ Usually excluded |
| **Covers non-dog damage?** | ❌ No | ✅ Yes |
| **Required by HuTas?** | ✅ Mandatory | ❌ Not accepted |
| **Average cost** | €35–€65/year | €50–€100/year |

**Important:** Your private liability insurance (*Private Haftpflichtversicherung*) almost always **excludes damage caused by pets**. You need a dedicated Hundehaftpflicht policy.

---

## Related Legal Requirements

- **Hundesteuer (Dog Tax):** Must be paid in addition to insurance. See [Dog Tax in Germany](/en/articles/dog-tax-in-germany-hundesteuer-expat-guide).
- **Dog Registration:** Microchip + TASSO required. See [How to Register a Dog in Germany](/en/articles/how-to-register-a-dog-in-germany-step-by-step).
- **Complete legal overview:** [The Expat's Guide to German Dog Laws](/en/articles/dog-laws-in-germany-expat-guide).

Ready to find insured, certified daycare for your dog? [Browse verified daycares in our directory](/en/directory).`
  },

  // ─── HOW TO REGISTER A DOG ────────────────────────────────────────────────────
  {
    slug: "how-to-register-a-dog-in-germany-step-by-step",
    title: "How to Register a Dog in Germany: Microchip, TASSO, Hundesteuer & Steuermarke",
    excerpt: "Registering a dog in Germany requires an ISO microchip, TASSO/FINDEFIX database enrollment, and Hundesteuer registration at your Bürgeramt. Step-by-step expat guide with deadlines.",
    featuredImage: "/images/articles/register-dog-germany-guide.svg",
    seoTitle: "How to Register a Dog in Germany: Step-by-Step Expat Guide",
    seoDescription: "Step-by-step guide to registering a dog in Germany. ISO microchip, TASSO pet registry, Hundesteuer at Bürgeramt, Steuermarke tag & deadlines for new dog owners.",
    body: `Registering a dog in Germany involves three separate but interconnected steps: **ISO microchip implantation**, **national pet database enrollment** (TASSO or FINDEFIX), and **municipal dog tax registration** (*Hundesteuer*) at your local Bürgeramt. New dog owners must complete all three within **2 to 4 weeks** of acquiring their pet or moving to a new German municipality.

---

## Step 1: ISO Microchip Implantation

Every dog in Germany must carry an **ISO 11784/11785 compliant microchip** (transponder). This is a legal requirement under the **EU Pet Regulation (EU 576/2013)** and German animal welfare law.

### What You Need to Know
- **Size:** The chip is rice-grain sized (12mm × 2mm), injected under the skin between the shoulder blades.
- **Cost:** €30–€60 at any German veterinary practice (*Tierarztpraxis*).
- **15-Digit Number:** The chip contains a unique 15-digit code (e.g., 276098101234567).
- **EU Pet Passport:** Your vet enters the chip number into your dog's **EU-Heimtierausweis** (EU Pet Passport).

### When Is It Required?
- **At first veterinary visit** for puppies born in Germany
- **Before entry** into Germany for dogs arriving from abroad
- **Before TASSO registration** (you need the chip number)

---

## Step 2: TASSO or FINDEFIX Pet Database Registration

Having a microchip is useless unless the chip number is linked to your contact information. Germany has two central pet registries:

### TASSO e.V. (Recommended)
- **Website:** [tasso.net](https://www.tasso.net)
- **Cost:** Free registration
- **Coverage:** Over 12 million registered pets
- **Features:** 24/7 hotline, international database, found-animal alerts
- **Registration:** Online in 5 minutes with chip number, your address, and a photo

### FINDEFIX
- **Website:** [findefix.com](https://www.findefix.com)
- **Cost:** Free basic registration
- **Coverage:** German national database
- **Features:** Direct shelter notifications, regional search

### Why Both?
Some shelters check TASSO first, others check FINDEFIX. Registering with **both** maximizes your dog's recovery chances if lost.

---

## Step 3: Hundesteuer Registration at Your Bürgeramt

Within **2 to 4 weeks** of acquiring your dog (or moving to a new city), you must register for **Hundesteuer** (dog tax) at your local citizens' office.

### Documents to Bring
1. **Valid ID** (*Personalausweis* or passport)
2. **Residence registration** (*Meldebescheinigung*) — from your Anmeldung
3. **Dog's microchip number** (from EU Pet Passport)
4. **Proof of acquisition** (adoption contract, purchase receipt, or deregistration from previous city)
5. **Castration certificate** (if applicable — some cities offer reduced rates for neutered dogs)

### What You Receive
- A **tax registration number** (*Steuernummer*) for your dog
- A **metal year-tag** (*Steuermarke*) by mail — must be worn on the collar in public
- An annual **SEPA direct debit** setup for automatic payment

For city-by-city Hundesteuer rates, see [Dog Tax in Germany: Hundesteuer Expat Guide](/en/articles/dog-tax-in-germany-hundesteuer-expat-guide).

---

## Registration Timeline for New Dog Owners

| Week | Action | Where |
|---|---|---|
| **Week 1** | Microchip implantation | Veterinary practice |
| **Week 1** | EU Pet Passport issuance | Veterinary practice |
| **Week 1** | TASSO + FINDEFIX registration | Online |
| **Week 1–2** | Hundehaftpflicht insurance | Online (Getsafe, FRIUP, etc.) |
| **Week 2–4** | Hundesteuer registration | Local Bürgeramt |
| **Week 2–4** | Receive Steuermarke | By mail |

---

## Special Cases

### Adopting from a German Shelter (Tierheim)
German shelters typically handle microchipping before adoption. You only need to **transfer the TASSO registration** to your name and register for Hundesteuer in your municipality. See [Dog Daycare vs. Boarding vs. Sitter](/en/articles/dog-daycare-vs-boarding-vs-sitter-germany) for post-adoption care planning.

### Bringing a Dog from Abroad
Non-EU dogs require additional steps including rabies titer testing and potentially quarantine. See [Bringing a Dog to Germany: Requirements & Checklist](/en/articles/bringing-a-dog-to-germany-requirements-checklist).

### Moving Between German Cities
When moving to a new city, you must **deregister** (*Abmeldung*) your dog from the old municipality and **re-register** (*Anmeldung*) in the new one. Most cities require this within 2 weeks of your move.

---

## What Happens If You Don't Register?

| Violation | Potential Consequence |
|---|---|
| Missing microchip | Fine up to €5,000 (EU regulation violation) |
| Unregistered Hundesteuer | Back-payment + 1% monthly penalty + fine |
| No TASSO/FINDEFIX | Not illegal, but dramatically reduces recovery chances |
| No Steuermarke in public | Fine of €50–€100 in spot checks |

---

## Related Guides

- **Insurance:** [Dog Liability Insurance in Germany (Hundehaftpflicht)](/en/articles/dog-liability-insurance-germany-hundehaftpflicht)
- **Legal overview:** [The Expat's Guide to German Dog Laws](/en/articles/dog-laws-in-germany-expat-guide)
- **Daycare requirements:** [What is a HuTa? German Daycare Guide](/en/articles/what-is-a-huta-german-dog-daycare-guide)

Ready to find daycare once your dog is registered? [Search verified facilities in our directory](/en/directory).`
  },

  // ─── LEAVING DOG HOME ALONE ───────────────────────────────────────────────────
  {
    slug: "leaving-dog-home-alone-laws-germany-welfare",
    title: "Leaving Dogs Home Alone in Germany: Welfare Laws, Time Limits & Daycare Alternatives",
    excerpt: "Germany's TierSchHuV mandates minimum 1 hour daily outdoor exercise and bans prolonged isolation. Learn legal alone-time limits, welfare rules, and daycare solutions for working owners.",
    featuredImage: "/images/articles/leaving-dog-home-alone-germany.svg",
    seoTitle: "Leaving Dogs Home Alone in Germany: Welfare Laws & Time Limits",
    seoDescription: "Can you leave a dog home alone all day in Germany? German animal welfare law (TierSchHuV) rules on alone time, exercise mandates, crate bans & daycare alternatives for working owners.",
    body: `Germany's **Animal Welfare Dog Ordinance (*Tierschutz-Hundeverordnung — TierSchHuV*)** establishes some of the world's most specific legal standards for daily dog care. While the ordinance does not set a rigid hourly timer for alone time, it mandates **minimum daily exercise, social contact, and prohibits prolonged confinement**—effectively making it illegal to leave a companion dog isolated for a full 8-to-10-hour workday without arrangements for care.

---

## What Does German Law Actually Say?

### § 2 TierSchHuV — General Care Requirements

The ordinance requires that dogs must be kept in a way that:
1. Meets their **species-specific behavioral needs** (*artgerechte Haltung*)
2. Provides **adequate food, water, and shelter**
3. Allows **sufficient freedom of movement**
4. Prevents **pain, suffering, or damage** (*Schaden*)

### § 2 Abs. 4 — Exercise Requirement

Dogs must receive outdoor exercise outside of their living space **at least twice per day, for a combined total of at least 1 hour**. This means:
- Two walks of 30 minutes each, or
- One 60-minute walk, or
- Equivalent off-leash exercise in a secure area

### § 2 Abs. 5 — Social Contact

Dogs must not be permanently isolated from human contact or other dogs. The ordinance states that dogs need **regular social interaction** appropriate to their species and temperament.

### § 3 — Space Requirements

- Dogs must have access to a **weather-protected resting area** with adequate space to stand, lie down, and turn around freely.
- **Crating dogs for extended periods is prohibited.** Wire crates (*Transportboxen*) may only be used for short medical recovery or transit—not as a daily confinement solution while owners are at work.

---

## How Long Can You Legally Leave a Dog Alone?

While German law does not specify "you cannot leave your dog alone for X hours," the **practical interpretation by veterinarians and animal welfare officers** is:

| Duration | Legal Risk | Guidance |
|---|---|---|
| **Up to 4 hours** | Low risk | Generally acceptable for adult, well-adjusted dogs |
| **4–6 hours** | Moderate risk | Acceptable only if dog has outdoor access (garden/balcony) and enrichment |
| **6–8 hours** | High risk | Borderline non-compliant if no outdoor access or midday walk |
| **8+ hours** | Very high risk | Likely violates TierSchHuV — complaints from neighbors can trigger veterinary office investigation |

---

## Tools Prohibited Under German Law

| Tool | Status | Legal Basis |
|---|---|---|
| **Prong collars** (*Stachelhalsbänder*) | **Illegal** | § 3 TierSchHuV |
| **Choke chains without stop** | **Illegal** | § 3 TierSchHuV |
| **Electronic shock collars** | **Illegal** | § 3 TierSchHuV |
| **Anti-bark citronella collars** | **Restrictive** | Permitted only under veterinary supervision |
| **Indoor wire crates (all-day)** | **Illegal** | § 2 TierSchHuV — no extended confinement |

---

## Solutions for Working Dog Owners

### 1. Dog Daycare (HuTa)
The most common solution for full-time office workers in Germany. HuTas provide supervised group care during working hours (typically 07:00–18:30), with structured play, mandatory rest periods, and professional supervision. See [What is a HuTa?](/en/articles/what-is-a-huta-german-dog-daycare-guide) for details.

**Cost:** €25–€55/day depending on city. See [The Cost of Dog Daycare in Germany](/en/articles/cost-of-dog-daycare-in-germany-pricing-guide-taxes).

### 2. Midday Dog Walker (*Gassigeher*)
A professional dog walker visits your home midday for a 30–60 minute walk. Costs **€15–€25 per walk**.

### 3. Private Dog Sitter (*Hundesitter*)
A sitter stays at your home or hosts your dog at theirs while you work. Costs **€15–€25/hour** or **€40–€70/day**.

### 4. Dog-Friendly Office (*Bürohund*)
Some German employers allow dogs in the office. This is **not a legal right** but a growing trend, especially in Berlin, Munich, and Hamburg startups.

---

## What Happens If a Neighbor Reports You?

If a neighbor reports suspected animal neglect, the local **Veterinary Office (*Veterinäramt*)** can:
1. Send an inspector to your home
2. Issue a formal warning (*Verwarnung*)
3. Impose a fine (*Bußgeld*) of **€500–€10,000**
4. In severe cases, **confiscate the dog** under § 16a TierSchG

---

## Related Legal Guides

- **Complete legal overview:** [The Expat's Guide to German Dog Laws](/en/articles/dog-laws-in-germany-expat-guide)
- **Care format comparison:** [Dog Daycare vs. Boarding vs. Sitter](/en/articles/dog-daycare-vs-boarding-vs-sitter-germany)
- **City-specific daycare:** [English-Speaking Dog Daycare in German Cities](/en/articles/english-speaking-dog-daycare-germany-cities)

Need daycare to stay compliant with German welfare law? [Find verified daycares near you](/en/directory).`
  },

  // ─── BRINGING A DOG TO GERMANY ────────────────────────────────────────────────
  {
    slug: "bringing-a-dog-to-germany-requirements-checklist",
    title: "Bringing a Dog to Germany: EU Pet Travel Rules, Rabies Titer Test & Banned Breeds",
    excerpt: "Moving to Germany with your dog? EU pet travel requires an ISO microchip, rabies vaccination, EU Pet Passport, and (for non-EU countries) a rabies antibody titer test. Complete relocation checklist.",
    featuredImage: "/images/articles/bringing-dog-to-germany-requirements.svg",
    seoTitle: "Bringing a Dog to Germany: Requirements, Rabies Titer & Checklist",
    seoDescription: "Complete guide to bringing a dog to Germany. EU pet travel rules, ISO microchip, rabies vaccination, titer test for non-EU dogs, banned breeds & step-by-step relocation checklist.",
    body: `Bringing a dog to Germany requires compliance with **EU Pet Regulation (EU) No 576/2013** and German national import laws. The requirements differ significantly depending on whether you are arriving from an **EU member state** or a **non-EU country**. Non-EU arrivals require additional rabies antibody titer testing and may face longer processing times.

---

## Requirements for Dogs Arriving from EU Countries

If your dog is already registered in an EU member state, the process is straightforward:

### Checklist for EU-to-Germany Dog Travel

| Requirement | Details |
|---|---|
| **ISO Microchip** | Must be implanted **before** rabies vaccination (15-digit ISO 11784/11785) |
| **Rabies Vaccination** | Must be current; administered at least **21 days before travel** |
| **EU Pet Passport** (*EU-Heimtierausweis*) | Issued by a licensed vet in your home EU country |
| **Maximum 5 pets** | Non-commercial transport limit of 5 pets per person |
| **No breed restrictions** | EU pet passport covers all breeds (but German national laws apply on arrival) |

### Arriving by Air
- Dogs in-cabin: Most Lufthansa, Eurowings, and KLM flights accept small dogs (<8 kg including carrier) in the cabin.
- Dogs in cargo: Larger dogs fly as checked baggage or cargo. Book well in advance—airlines limit pets per flight.
- **Frankfurt (FRA)** and **Munich (MUC)** airports have designated pet relief areas in arrivals.

---

## Requirements for Dogs Arriving from Non-EU Countries

Dogs arriving from outside the EU face additional scrutiny under **EU Regulation 576/2013** and **German import law (Tierseuchenverordnung)**:

### Step-by-Step for Non-EU Dog Import

| Step | Timing | Details |
|---|---|---|
| **1. ISO Microchip** | Before rabies vaccination | Must be implanted first — vaccination before chip = invalid |
| **2. Rabies Vaccination** | At least 21 days before titer test | Standard killed-virus vaccine |
| **3. Rabies Antibody Titer Test** | At least 30 days after vaccination | Blood sample analyzed at EU-approved lab; result ≥0.5 IU/ml |
| **4. 3-Month Waiting Period** | After successful titer test | Must wait 3 calendar months before entry |
| **5. Veterinary Health Certificate** | Within 10 days of departure | Issued by official government vet in country of origin |
| **6. EU Entry Point** | At designated border inspection post | Must enter EU through an approved airport/port with veterinary controls |

### Countries with Different Rules
- **Listed Third Countries** (e.g., USA, Canada, Australia, Japan): Standard titer test + 3-month wait
- **Unlisted Third Countries** (e.g., China, India, Brazil): Additional quarantine or testing may apply

---

## Banned & Restricted Breeds in Germany

Even with valid EU pet documents, **German national law** (*Hundegesetz*) restricts certain breeds:

### Federal Import Ban (§ 2 LHundEinfuVO)
The following breeds are **banned from import into Germany**:
- **Pit Bull Terrier**
- **American Staffordshire Terrier**
- **Staffordshire Bull Terrier**
- **Bull Terrier**
- **Crosses of the above breeds**

### State-Level Breed Restrictions
Several German states regulate additional breeds with mandatory insurance, leash, muzzle, and character testing (*Wesenstest*) requirements. See [The Expat's Guide to German Dog Laws](/en/articles/dog-laws-in-germany-expat-guide) for state-by-state details.

---

## Post-Arrival Registration Checklist

Once your dog has entered Germany, complete these registrations within 2–4 weeks:

| Task | Deadline | Where |
|---|---|---|
| **TASSO/FINDEFIX registration** | Week 1 | Online (free) |
| **Hundesteuer registration** | Week 2–4 | Local Bürgeramt |
| **Hundehaftpflicht insurance** | Week 1–2 | Online (Getsafe, FRIUP, etc.) |
| **Local vet registration** | Week 1 | Any Tierarztpraxis |
| **Vaccination booster check** | As needed | Local vet |

For detailed registration steps, see [How to Register a Dog in Germany](/en/articles/how-to-register-a-dog-in-germany-step-by-step).

---

## Airlines That Fly Dogs to Germany

| Airline | In-Cabin (<8 kg) | Checked Baggage | Cargo |
|---|---|---|---|
| **Lufthansa** | ✅ | ✅ | ✅ |
| **Eurowings** | ✅ | ❌ | ❌ |
| **KLM** | ✅ | ✅ | ✅ |
| **Air France** | ✅ | ✅ | ✅ |
| **Turkish Airlines** | ✅ | ✅ | ✅ |

---

## Cost Breakdown: Relocating a Dog to Germany

| Item | Estimated Cost |
|---|---|
| ISO Microchip | €30–€60 |
| Rabies Vaccination | €30–€60 |
| Rabies Titer Test (non-EU) | €80–€150 |
| EU Pet Passport | €10–€25 |
| Veterinary Health Certificate | €50–€100 |
| Airline Pet Fee (in-cabin) | €50–€120 |
| Airline Pet Fee (cargo) | €200–€500 |
| Hundesteuer (annual) | €50–€180 |
| Hundehaftpflicht (annual) | €35–€65 |

---

## Related Guides

- **Daycare formats:** [Dog Daycare vs. Boarding vs. Sitter](/en/articles/dog-daycare-vs-boarding-vs-sitter-germany)
- **Legal overview:** [The Expat's Guide to German Dog Laws](/en/articles/dog-laws-in-germany-expat-guide)
- **HuTa requirements:** [What is a HuTa?](/en/articles/what-is-a-huta-german-dog-daycare-guide)

Once your dog is settled in Germany, find professional daycare: [Browse our directory](/en/directory).`
  },
];

async function seedCluster3() {
  console.log("Seeding 5 Cluster 3 Legal/Insurance articles (EN)...");

  const admin = await prisma.user.findFirst({ where: { role: "owner" } });
  if (!admin) throw new Error("No admin user found.");

  const category = await prisma.category.findFirst({
    where: { type: "article", translations: { some: { slug: "dog-care-guides" } } },
  });
  if (!category) throw new Error("Category 'dog-care-guides' not found.");

  for (const art of articles) {
    console.log(`Processing: ${art.slug}`);

    const existingTr = await prisma.contentTranslation.findUnique({
      where: { locale_slug: { locale: "en", slug: art.slug } },
    });

    let contentItemId: string;

    if (existingTr) {
      contentItemId = existingTr.contentItemId;
      console.log(`  → Updating existing item ${contentItemId}`);
      await prisma.contentItem.update({
        where: { id: contentItemId },
        data: { status: "published", featuredImage: art.featuredImage, publishedAt: new Date("2026-08-21T10:00:00Z"), authorId: admin.id },
      });
      await prisma.contentTranslation.update({
        where: { id: existingTr.id },
        data: { title: art.title, excerpt: art.excerpt, body: art.body, status: "published" },
      });
    } else {
      console.log(`  → Creating new item`);
      const item = await prisma.contentItem.create({
        data: {
          type: "article",
          status: "published",
          authorId: admin.id,
          featuredImage: art.featuredImage,
          publishedAt: new Date("2026-08-21T10:00:00Z"),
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

  console.log("✅ Successfully seeded 5 Cluster 3 legal/insurance articles!");
}

seedCluster3()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
