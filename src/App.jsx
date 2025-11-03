import React, { useMemo, useRef, useState } from "react";

function shuffle(array, rng) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Question Bank (100 items) ----
const QB = [
  { id: 1, cat: "Hematology", q: "Which stain is most appropriate for evaluating reticulocytes?", choices: ["Wright-Giemsa", "Prussian blue", "New methylene blue", "Sudan Black B"], correct: 2, exp: "Reticulocytes are visualized with supravital stains such as new methylene blue." },
  { id: 2, cat: "Hematology", q: "A mean corpuscular volume (MCV) of 72 fL suggests which morphology?", choices: ["Normocytic", "Macrocytic", "Microcytic", "Dimorphic"], correct: 2, exp: "MCV < 80 fL indicates microcytosis." },
  { id: 3, cat: "Hematology", q: "Which condition commonly shows target cells (codocytes)?", choices: ["Iron deficiency", "Thalassemia", "Hereditary spherocytosis", "DIC"], correct: 1, exp: "Target cells classically appear in thalassemias and some liver disease." },
  { id: 4, cat: "Hematology", q: "What is the reference method for hemoglobin?", choices: ["SLS method", "Cyanmethemoglobin (Drabkin)", "HemoCue photometry", "Copper sulfate"], correct: 1, exp: "The cyanmethemoglobin method is the reference spectrophotometric method." },
  { id: 5, cat: "Hematology", q: "Elevated RDW with low MCV most strongly suggests:", choices: ["Early iron deficiency", "Aplastic anemia", "Sickle cell trait", "Acute blood loss"], correct: 0, exp: "High RDW reflects anisocytosis; with low MCV, early IDA is likely." },
  { id: 6, cat: "Hematology", q: "Which anticoagulant is used for CBC testing?", choices: ["Sodium citrate", "EDTA (K2/K3)", "Heparin", "Oxalate"], correct: 1, exp: "EDTA preserves cell morphology and is standard for CBC." },
  { id: 7, cat: "Hematology", q: "Sickle cell screening (solubility) turns turbid. What is the next appropriate test?", choices: ["Kleihauer-Betke", "Hemoglobin electrophoresis or HPLC", "DAT (Coombs)", "Osmotic fragility"], correct: 1, exp: "Confirm with Hb electrophoresis/HPLC to identify Hb S and other variants." },
  { id: 8, cat: "Hematology", q: "Which parasitic infection is best detected by thick and thin blood smears?", choices: ["Trypanosoma cruzi", "Plasmodium species", "Giardia lamblia", "Leishmana donovani"], correct: 1, exp: "Malaria diagnosis uses thick/thin smears stained with Giemsa." },
  { id: 9, cat: "Hematology", q: "Auer rods are most specific for which leukemia?", choices: ["ALL", "CLL", "AML", "CML"], correct: 2, exp: "Auer rods are myeloid granule aggregates seen in AML, especially APL." },
  { id: 10, cat: "Hematology", q: "Which index is calculated as (Hgb/Hct)×100?", choices: ["MCH", "MCHC", "MCV", "RDW"], correct: 1, exp: "MCHC = (Hgb/Hct) × 100 and reflects hemoglobin concentration in RBCs." },

  { id: 11, cat: "Chemistry", q: "Fasting plasma glucose of 128 mg/dL on two occasions is consistent with:", choices: ["Prediabetes", "Normal", "Diabetes mellitus", "Stress hyperglycemia"], correct: 2, exp: "A FPG ≥126 mg/dL on two separate days meets diagnostic criteria for diabetes." },
  { id: 12, cat: "Chemistry", q: "Which enzyme is most specific for acute pancreatitis?", choices: ["Amylase", "AST", "Lipase", "ALP"], correct: 2, exp: "Lipase is more specific and remains elevated longer than amylase." },
  { id: 13, cat: "Chemistry", q: "A hemolyzed specimen falsely elevates which analyte most?", choices: ["Potassium", "Sodium", "Chloride", "Bicarbonate"], correct: 0, exp: "RBCs contain high K+; hemolysis releases intracellular potassium." },
  { id: 14, cat: "Chemistry", q: "The anion gap is calculated as:", choices: ["(Na + K) – (Cl + HCO3)", "(Na – Cl) × HCO3", "(Na + Cl) – K", "Na – (Cl × HCO3)"], correct: 0, exp: "Standard anion gap uses Na(+K) minus Cl and bicarbonate." },
  { id: 15, cat: "Chemistry", q: "Which cardiac biomarker rises earliest after MI?", choices: ["Troponin I/T", "CK-MB", "Myoglobin", "BNP"], correct: 2, exp: "Myoglobin rises earliest but is nonspecific; troponin is most specific." },
  { id: 16, cat: "Chemistry", q: "Unconjugated hyperbilirubinemia is typical of:", choices: ["Bile duct obstruction", "Hemolysis or Gilbert syndrome", "Hepatocellular cholestasis", "Rotor syndrome"], correct: 1, exp: "Pre-hepatic causes produce indirect (unconjugated) bilirubin elevation." },
  { id: 17, cat: "Chemistry", q: "The reference method for serum creatinine is:", choices: ["Isotope dilution mass spectrometry (IDMS) traceable", "Jaffe only", "Enzymatic uricase", "HPLC ammonia"], correct: 0, exp: "Creatinine assays are standardized to IDMS; many labs use enzymatic methods calibrated to IDMS." },
  { id: 18, cat: "Chemistry", q: "Select the specimen requirement for arterial blood gases (ABG):", choices: ["Serum in SST", "Venous EDTA", "Heparinized arterial whole blood on ice", "Citrate plasma"], correct: 2, exp: "ABGs require anaerobic collection in heparinized syringes and prompt analysis." },
  { id: 19, cat: "Chemistry", q: "Which lipoprotein is considered cardioprotective?", choices: ["LDL", "VLDL", "HDL", "Chylomicrons"], correct: 2, exp: "HDL is inversely associated with cardiovascular risk." },
  { id: 20, cat: "Chemistry", q: "A TSH of 0.02 mIU/L with elevated free T4 suggests:", choices: ["Primary hypothyroidism", "Secondary hypothyroidism", "Primary hyperthyroidism", "Euthyroid sick syndrome"], correct: 2, exp: "Low TSH with high FT4 indicates primary hyperthyroidism (thyrotoxicosis)." },

  { id: 21, cat: "UA/Body Fluids", q: "Urine with positive nitrite and leukocyte esterase most suggests:", choices: ["Kidney stones", "UTI with nitrate-reducing bacteria", "Glomerulonephritis", "Diabetes insipidus"], correct: 1, exp: "Nitrite indicates nitrate-reducing organisms (e.g., Enterobacterales); LE suggests WBCs." },
  { id: 22, cat: "UA/Body Fluids", q: "Which crystal typically forms in acidic urine and is envelope-shaped?", choices: ["Uric acid", "Calcium oxalate", "Triple phosphate", "Cystine"], correct: 1, exp: "Calcium oxalate dihydrate crystals appear as envelopes/X-shapes." },
  { id: 23, cat: "UA/Body Fluids", q: "The presence of dysmorphic RBCs in urine sediment is most consistent with:", choices: ["Lower UTI", "Glomerular bleeding", "Contamination", "Interstitial nephritis"], correct: 1, exp: "Glomerular hematuria produces acanthocytic/dysmorphic RBCs." },
  { id: 24, cat: "UA/Body Fluids", q: "CSF with xanthochromia indicates:", choices: ["Traumatic tap", "Subarachnoid hemorrhage or prior bleed", "Multiple sclerosis", "Purulent meningitis"], correct: 1, exp: "Xanthochromia (yellow) suggests prior RBC breakdown after SAH." },
  { id: 25, cat: "UA/Body Fluids", q: "Pleural fluid with pH < 7.20 most supports:", choices: ["Transudate", "Exudate from complicated parapneumonic effusion", "Chylothorax", "Hemothorax"], correct: 1, exp: "Low pH indicates complicated parapneumonic effusions/empyema requiring drainage." },
  { id: 26, cat: "UA/Body Fluids", q: "Semen analysis should begin within how many minutes of collection?", choices: ["5", "15–60", "90–120", ">180"], correct: 1, exp: "WHO guidelines recommend analysis within 60 minutes (after liquefaction)." },
  { id: 27, cat: "UA/Body Fluids", q: "A urine specimen left at room temperature for 8 hours is most likely to show:", choices: ["Lower pH", "Higher glucose", "Decreased bacteria", "Increased pH and decreased ketones"], correct: 3, exp: "Bacterial growth raises pH and metabolizes ketones/glucose." },
  { id: 28, cat: "UA/Body Fluids", q: "Which urinary cast is most specific for chronic kidney disease?", choices: ["Hyaline", "Granular", "Waxy", "RBC"], correct: 2, exp: "Broad, waxy casts are associated with advanced renal failure." },
  { id: 29, cat: "UA/Body Fluids", q: "Synovial fluid with negatively birefringent, needle-shaped crystals indicates:", choices: ["CPPD (pseudogout)", "Gout (monosodium urate)", "Septic arthritis", "Hemarthrosis"], correct: 1, exp: "MSU crystals are needle-like and negatively birefringent under polarized light." },
  { id: 30, cat: "UA/Body Fluids", q: "Proteinuria best initially assessed by:", choices: ["SSA precipitation", "24-hour urine only", "Albumin-to-creatinine ratio (ACR) on random urine", "Dipstick alone"], correct: 2, exp: "ACR on spot urine correlates with 24-hour protein excretion and is recommended." },

  { id: 31, cat: "Microbiology", q: "Which agar is selective for Gram-negative rods and differentiates lactose fermenters?", choices: ["Blood agar", "MacConkey", "Chocolate", "CNA"], correct: 1, exp: "MacConkey selects for GNRs; lactose fermenters appear pink." },
  { id: 32, cat: "Microbiology", q: "Catalase-positive, coagulase-positive Gram-positive cocci are most likely:", choices: ["Streptococcus pyogenes", "Staphylococcus aureus", "Enterococcus faecalis", "Staphylococcus epidermidis"], correct: 1, exp: "S. aureus is catalase and coagulase positive." },
  { id: 33, cat: "Microbiology", q: "An optochin-sensitive alpha-hemolytic Streptococcus from sputum suggests:", choices: ["S. pyogenes", "Viridans streptococci", "S. pneumoniae", "Enterococcus"], correct: 2, exp: "S. pneumoniae is optochin sensitive and bile soluble." },
  { id: 34, cat: "Microbiology", q: "Acid-fast bacilli are detected using:", choices: ["India ink", "Ziehl–Neelsen or Kinyoun stain", "Lactophenol cotton blue", "Gram stain only"], correct: 1, exp: "AFB require acid-fast stains due to mycolic acids." },
  { id: 35, cat: "Microbiology", q: "CAMP test positivity identifies:", choices: ["Group B Streptococcus (S. agalactiae)", "Group A Streptococcus", "Listeria monocytogenes", "S. aureus"], correct: 0, exp: "CAMP factor enhances hemolysis with S. aureus; characteristic of GBS." },
  { id: 36, cat: "Microbiology", q: "Which organism is associated with pseudomembranous colitis?", choices: ["E. coli O157:H7", "Clostridioides difficile", "Shigella sonnei", "Vibrio cholerae"], correct: 1, exp: "C. difficile toxins cause antibiotic-associated colitis." },
  { id: 37, cat: "Microbiology", q: "Thayer–Martin medium is used to isolate:", choices: ["Neisseria gonorrhoeae", "Campylobacter", "Yersinia pestis", "Mycoplasma"], correct: 0, exp: "Thayer–Martin is chocolate agar with antibiotics selective for pathogenic Neisseria." },
  { id: 38, cat: "Microbiology", q: "Positive oxidase test with blue color within 10 seconds suggests:", choices: ["E. coli", "Pseudomonas aeruginosa", "Proteus mirabilis", "Acinetobacter baumannii"], correct: 1, exp: "P. aeruginosa is oxidase positive and produces green pigment." },
  { id: 39, cat: "Microbiology", q: "Which parasite is detected by acid-fast stain in stool?", choices: ["Giardia", "Entamoeba histolytica", "Cryptosporidium parvum", "Ascaris"], correct: 2, exp: "Cryptosporidium oocysts are acid-fast positive in modified stains." },
  { id: 40, cat: "Microbiology", q: "Growth at 42°C, curved GNR, oxidase positive, microaerophilic—most consistent with:", choices: ["Campylobacter jejuni", "Helicobacter pylori", "Vibrio vulnificus", "Aeromonas hydrophila"], correct: 0, exp: "C. jejuni grows at 42°C and is microaerophilic/oxidase positive." },

  { id: 41, cat: "Immunology", q: "The principle of ELISA primarily relies on:", choices: ["Antigen–antibody binding with enzyme-labeled detection", "Electrophoretic mobility", "Agglutination of latex beads only", "Fluorescent nucleic acid probes"], correct: 0, exp: "ELISA uses enzyme-labeled antibodies to detect antigen–antibody complexes." },
  { id: 42, cat: "Immunology", q: "A positive ANA by IFA with a homogenous pattern most commonly indicates:", choices: ["Sjögren syndrome", "Systemic lupus erythematosus", "Scleroderma", "Dermatomyositis"], correct: 1, exp: "Homogenous pattern correlates with anti-dsDNA/anti-histone seen in SLE." },
  { id: 43, cat: "Immunology", q: "Which immunoglobulin class crosses the placenta?", choices: ["IgA", "IgM", "IgG", "IgE"], correct: 2, exp: "IgG is the only class that crosses the placenta in significant amounts." },
  { id: 44, cat: "Immunology", q: "RPR is a(n):", choices: ["Treponemal test", "Nontreponemal flocculation test", "Culture method", "PCR"], correct: 1, exp: "RPR detects reagin antibodies; confirmation requires treponemal tests." },
  { id: 45, cat: "Immunology", q: "The prozone effect may cause:", choices: ["False increase", "False decrease due to antibody excess", "Interference from bilirubin", "Hook due to antigen excess"], correct: 1, exp: "In some agglutination assays, very high antibody can prevent lattice formation (prozone)." },
  { id: 46, cat: "Immunology", q: "CRP is primarily a marker of:", choices: ["Viral load", "Acute-phase inflammation", "Autoimmune specificity", "Allergy"], correct: 1, exp: "C-reactive protein rises in acute inflammation and is nonspecific." },
  { id: 47, cat: "Immunology", q: "Interpretation of hepatitis B profile: HBsAg negative, anti-HBc positive, anti-HBs positive:", choices: ["Acute infection", "Chronic infection", "Recovered and immune (natural)", "Vaccinated only"], correct: 2, exp: "Natural immunity yields anti-HBc and anti-HBs positivity with absent HBsAg." },
  { id: 48, cat: "Immunology", q: "The Monospot test detects:", choices: ["EBV viral capsid antigen", "Heterophile antibodies", "CMV IgM", "Toxoplasma IgG"], correct: 1, exp: "Monospot is a heterophile antibody agglutination test for EBV IM." },
  { id: 49, cat: "Immunology", q: "Which hypersensitivity type is IgE-mediated?", choices: ["Type I", "Type II", "Type III", "Type IV"], correct: 0, exp: "Type I reactions are immediate and mediated by IgE (e.g., anaphylaxis)." },
  { id: 50, cat: "Immunology", q: "A Western blot confirms which of the following most classically?", choices: ["HIV antibody", "Influenza A", "HBsAg", "Treponema pallidum"], correct: 0, exp: "Historically used to confirm HIV antibodies; now replaced by immunoassays/Geenius in algorithms." },

  { id: 51, cat: "Blood Bank", q: "The universal red cell donor is:", choices: ["O+", "O−", "AB+", "A−"], correct: 1, exp: "O negative RBCs lack A, B, and D antigens; often used in emergencies." },
  { id: 52, cat: "Blood Bank", q: "Which antibody is most clinically significant at 37°C and AHG?", choices: ["anti-M (cold)", "anti-I (cold)", "anti-D", "anti-P1 (cold)"], correct: 2, exp: "Rh (e.g., anti-D) is IgG, reacts at 37°C/AHG, and can cause HDFN/HTR." },
  { id: 53, cat: "Blood Bank", q: "Crossmatch incompatibility with negative antibody screen suggests:", choices: ["Cold autoantibody in patient serum", "Donor unit has antigen for an antibody not on screen cells", "Clerical error only", "Alloantibody to D"], correct: 1, exp: "If screen is negative but crossmatch incompatible, donor may have low-frequency antigen." },
  { id: 54, cat: "Blood Bank", q: "DAT detects:", choices: ["In vivo coating of patient RBCs with IgG/C3", "In vitro agglutination only", "Serum free antibody", "Antigen density"], correct: 0, exp: "The direct antiglobulin test identifies antibodies/complement bound to patient RBCs in vivo." },
  { id: 55, cat: "Blood Bank", q: "Kleihauer-Betke test is used to:", choices: ["Screen donors for malaria", "Quantify fetomaternal hemorrhage", "Detect warm autoantibodies", "Confirm ABO"], correct: 1, exp: "KB acid elution estimates fetal RBCs in maternal blood to calculate RhIG dose." },
  { id: 56, cat: "Blood Bank", q: "Platelets should be stored at:", choices: ["1–6°C with agitation", "20–24°C with agitation", "−18°C", "Room temp without agitation"], correct: 1, exp: "Platelets are stored at room temperature with constant gentle agitation." },
  { id: 57, cat: "Blood Bank", q: "Which donor is deferred permanently?", choices: ["Recent tattoo 3 months ago", "History of hepatitis B infection", "Travel to malaria area 6 months ago", "Recent dental cleaning"], correct: 1, exp: "HBV infection is a permanent deferral (per many donor center policies)." },
  { id: 58, cat: "Blood Bank", q: "Massive transfusion is typically defined as replacement of:", choices: ["50% blood volume in 6 h", "One total blood volume within 24 h", "2 units in 1 h", ">4 units in 24 h"], correct: 1, exp: "Common definition: ≥1 blood volume in 24 hours or ≥10 units RBCs in adult." },
  { id: 59, cat: "Blood Bank", q: "Which situation increases risk for TRALI?", choices: ["Male plasma", "Female multiparous plasma with HLA antibodies", "Irradiated RBCs", "Leukoreduction"], correct: 1, exp: "Donor HLA/HNA antibodies (often in multiparous females) implicated in TRALI." },
  { id: 60, cat: "Blood Bank", q: "Irradiation of cellular blood components prevents:", choices: ["Bacterial contamination", "TA-GVHD", "TRALI", "Hemolysis in cold"], correct: 1, exp: "Irradiation inactivates donor lymphocytes to prevent transfusion-associated GVHD." },

  { id: 61, cat: "Coagulation", q: "Prolonged PT with normal aPTT suggests deficiency/inhibition of:", choices: ["Intrinsic pathway factors VIII, IX, XI", "Common pathway factors X, V, II, fibrinogen", "Extrinsic factor VII", "Contact factors"], correct: 2, exp: "PT evaluates extrinsic (VII) and common pathways; isolated PT prolongation points to VII." },
  { id: 62, cat: "Coagulation", q: "Heparin therapy primarily prolongs:", choices: ["PT", "aPTT", "TT only", "Bleeding time"], correct: 1, exp: "Unfractionated heparin potentiates antithrombin and prolongs aPTT and TT." },
  { id: 63, cat: "Coagulation", q: "A mixing study that corrects immediately but prolongs after incubation suggests:", choices: ["Factor deficiency", "Lupus anticoagulant", "Time-dependent inhibitor (e.g., FVIII inhibitor)", "DIC"], correct: 2, exp: "Time-dependent inhibitors show initial correction then prolongation upon incubation." },
  { id: 64, cat: "Coagulation", q: "D-dimer elevation reflects:", choices: ["Fibrin formation and degradation", "Platelet activation only", "Fibrinogen concentration only", "Intrinsic pathway activation only"], correct: 0, exp: "D-dimer indicates cross-linked fibrin breakdown; elevated in DIC, VTE, etc." },
  { id: 65, cat: "Coagulation", q: "Warfarin therapy monitors primarily with:", choices: ["aPTT", "PT/INR", "TT", "Platelet count"], correct: 1, exp: "Warfarin reduces vitamin K–dependent factors; PT/INR monitors effect." },
  { id: 66, cat: "Coagulation", q: "Which factor deficiency shows prolonged aPTT that corrects with mixing and normal PT?", choices: ["Factor VII", "Factor IX", "Factor X", "Factor II"], correct: 1, exp: "Intrinsic pathway deficiencies (e.g., IX) prolong aPTT with correction on mixing." },
  { id: 67, cat: "Coagulation", q: "Fibrinogen reference range is approximately:", choices: ["50–100 mg/dL", "150–400 mg/dL", "400–700 mg/dL", ">700 mg/dL"], correct: 1, exp: "Typical adult plasma fibrinogen is ~150–400 mg/dL." },
  { id: 68, cat: "Coagulation", q: "Which test detects platelet function under high shear?", choices: ["Platelet count", "PFA-100/200 closure time", "Bleeding time only", "MPV"], correct: 1, exp: "PFA closure time assesses primary hemostasis/platelet function with cartridges." },
  { id: 69, cat: "Coagulation", q: "DIC typically shows all EXCEPT:", choices: ["Thrombocytopenia", "Elevated D-dimer", "Prolonged PT/aPTT", "Increased fibrinogen"], correct: 3, exp: "Fibrinogen is consumed in DIC and is usually decreased." },
  { id: 70, cat: "Coagulation", q: "Reversal agent for dabigatran is:", choices: ["Idarucizumab", "Andexanet alfa", "Vitamin K", "Protamine sulfate"], correct: 0, exp: "Idarucizumab is the specific antidote for dabigatran (a direct thrombin inhibitor)." },

  { id: 71, cat: "Molecular", q: "PCR involves which key steps?", choices: ["Denaturation, annealing, extension", "Extraction, digestion, precipitation", "Hybridization, ligation, transformation", "Northern, Southern, Western"], correct: 0, exp: "PCR cycles through denaturation, primer annealing, and extension." },
  { id: 72, cat: "Molecular", q: "Real-time PCR monitors amplification via:", choices: ["Agarose bands only", "Fluorescent signal proportional to product", "Radiolabeled probes", "Mass spectrometry"], correct: 1, exp: "qPCR measures fluorescence in real time as amplicons accumulate." },
  { id: 73, cat: "Molecular", q: "Which contamination control is BEST for PCR?", choices: ["Open benches", "UV decontamination and unidirectional workflow", "Re-using tips", "No negative controls"], correct: 1, exp: "Use physical separation, UV, filtered tips, and controls to prevent amplicon carryover." },
  { id: 74, cat: "Molecular", q: "The Ct value is inversely related to:", choices: ["Initial target quantity", "Annealing temperature", "Amplicon size", "Extension time"], correct: 0, exp: "Lower Ct = more starting template present." },
  { id: 75, cat: "Molecular", q: "Sanger sequencing detects:", choices: ["Large copy-number variants only", "Single-nucleotide variants and small indels", "Protein expression", "Epigenetic methylation patterns only"], correct: 1, exp: "Sanger is best for SNVs and small indels in targeted regions." },
  { id: 76, cat: "Molecular", q: "Which gene translocation is classic for CML?", choices: ["t(9;22) BCR-ABL1", "t(15;17) PML-RARA", "t(8;14) MYC", "t(14;18) BCL2"], correct: 0, exp: "Philadelphia chromosome t(9;22) producing BCR-ABL1 defines CML." },
  { id: 77, cat: "Molecular", q: "RNA is best preserved using:", choices: ["EDTA whole blood at room temp for days", "RNase-free tubes and prompt stabilization (e.g., RNAlater)", "Heparinized tubes for PCR", "Repeated freeze–thaw"], correct: 1, exp: "RNA is labile; use RNase-free technique and stabilization reagents." },
  { id: 78, cat: "Molecular", q: "Which control verifies extraction success?", choices: ["No-template control", "Internal housekeeping gene control", "Positive amplification control only", "Calibrator sample only"], correct: 1, exp: "Amplifying a housekeeping gene shows extraction and amplification competency." },
  { id: 79, cat: "Molecular", q: "Melt-curve analysis helps to:", choices: ["Quantify protein", "Differentiate amplicons by Tm", "Replace controls", "Sequence DNA directly"], correct: 1, exp: "Distinct amplicons show characteristic melting temperatures in qPCR." },
  { id: 80, cat: "Molecular", q: "Which step minimizes carryover contamination in RT-PCR?", choices: ["No-template controls only", "UNG/uracil-dNTP system", "Higher MgCl2", "Skipping reverse transcription"], correct: 1, exp: "Incorporating dUTP and treating with uracil-N-glycosylase degrades prior amplicons." },

  { id: 81, cat: "Lab Ops/QA", q: "Levey–Jennings charts primarily display:", choices: ["Patient trends", "Quality control results over time", "Calibration curves", "Reference ranges"], correct: 1, exp: "Levey–Jennings plots QC values vs. time with control limits." },
  { id: 82, cat: "Lab Ops/QA", q: "Westgard 12s rule violation indicates:", choices: ["Reject run always", "Warning to check for random error", "Systematic shift", "No action"], correct: 1, exp: "A single control beyond 2 SD is a warning; investigate before rejecting." },
  { id: 83, cat: "Lab Ops/QA", q: "Proficiency testing (PT) requirements under CLIA include:", choices: ["Optional for high complexity labs", "Must test PT samples like patient samples", "May repeat until desired result", "Share results with other labs"], correct: 1, exp: "PT samples must be tested and handled as routine patient specimens; referral/sharing is prohibited." },
  { id: 84, cat: "Lab Ops/QA", q: "The best approach to a delta check flag is to:", choices: ["Release immediately", "Verify ID, inspect specimen, consider redraw", "Average prior results", "Ignore if physician well-known"], correct: 1, exp: "Delta checks require confirmation of identity/specimen integrity and potential redraw." },
  { id: 85, cat: "Lab Ops/QA", q: "Which phase includes specimen acceptability criteria?", choices: ["Pre-analytical", "Analytical", "Post-analytical", "Management only"], correct: 0, exp: "Pre-analytical phase covers patient prep, ID, collection, transport, and acceptability." },
  { id: 86, cat: "Lab Ops/QA", q: "Lot-to-lot verification primarily evaluates:", choices: ["Instrument precision only", "Reagent stability across lots", "Reference ranges only", "Turnaround time"], correct: 1, exp: "Before using a new lot, compare results/QC vs. current lot for bias and precision." },
  { id: 87, cat: "Lab Ops/QA", q: "A root-cause analysis (RCA) is used in:", choices: ["Corrective and preventive action (CAPA)", "Billing only", "Scheduling", "Marketing"], correct: 0, exp: "RCA identifies underlying causes to implement CAPA and prevent recurrence." },
  { id: 88, cat: "Lab Ops/QA", q: "Which document defines step-by-step testing procedures?", choices: ["Policy", "SOP", "Form", "Record"], correct: 1, exp: "SOPs give detailed procedural steps and acceptance criteria." },
  { id: 89, cat: "Lab Ops/QA", q: "The most effective patient identifier set is:", choices: ["Name only", "Name and phone number", "Two unique identifiers (e.g., full name and DOB/MRN)", "Room number"], correct: 2, exp: "Use two independent identifiers as required by standards." },
  { id: 90, cat: "Lab Ops/QA", q: "Which is TRUE regarding reference intervals?", choices: ["May be transferred without verification", "Must consider analytical method and population", "Do not require statistics", "Same for pediatrics and adults"], correct: 1, exp: "Reference intervals are method- and population-specific and require verification/establishment." },

  { id: 91, cat: "FL Laws/Rules", q: "Which Florida law section governs clinical laboratory personnel licensure?", choices: ["Chapter 468, F.S.", "Chapter 483, Part III, F.S.", "Chapter 401, F.S.", "Chapter 381, F.S."], correct: 1, exp: "Florida Statutes Chapter 483, Part III covers Clinical Laboratory Personnel." },
  { id: 92, cat: "FL Laws/Rules", q: "Florida’s administrative rules for clinical lab personnel are in:", choices: ["64B32, F.A.C.", "64B3, F.A.C.", "59A-7, F.A.C.", "62-550, F.A.C."], correct: 1, exp: "Board of Clinical Laboratory Personnel rules are found in 64B3, F.A.C." },
  { id: 93, cat: "FL Laws/Rules", q: "Which board oversees licensing of clinical laboratory personnel in Florida?", choices: ["Board of Medicine", "Board of Clinical Laboratory Personnel", "Board of Nursing", "Board of Pharmacy"], correct: 1, exp: "The Board of Clinical Laboratory Personnel is established under Ch. 483, F.S." },
  { id: 94, cat: "FL Laws/Rules", q: "Under CLIA, PT samples must be handled:", choices: ["Differently to ensure accuracy", "Exactly like patient samples without referral", "Shared with reference labs", "By the lab director only"], correct: 1, exp: "Federal CLIA rules require testing PT samples as routine patient specimens and forbid referral." },
  { id: 95, cat: "FL Laws/Rules", q: "Which is TRUE about Florida CE for license renewal (general guidance)?", choices: ["No CE required", "Only specialty hours count", "CE must be reported before renewal and tracked via CE Broker", "Only live courses count"], correct: 2, exp: "Florida uses CE Broker; licensees attest/report CE before renewal (see Board site)." },
  { id: 96, cat: "FL Laws/Rules", q: "According to 64B3, training programs must include content across which phases?", choices: ["Analytical only", "Pre-analytical, analytical, and post-analytical", "Post-analytical only", "Pre-analytical only"], correct: 1, exp: "Rule 64B3-3.003 specifies instruction across all testing phases." },
  { id: 97, cat: "FL Laws/Rules", q: "Which personnel action would MOST likely require immediate notification to the lab director?", choices: ["Change in reagent vendor", "PT failure or suspected specimen referral", "New LIS theme color", "Routine supply shortage"], correct: 1, exp: "PT violations/concerns trigger director attention and mandated responses under CLIA/Florida." },
  { id: 98, cat: "FL Laws/Rules", q: "Scope of practice for an MLT in Florida BEST described as:", choices: ["Independent practice without supervision", "Testing within licensed specialties under appropriate supervision", "Director-level responsibilities", "Phlebotomy only"], correct: 1, exp: "MLTs perform testing within specialties and supervision defined by statute/rule and CLIA complexity." },
  { id: 99, cat: "FL Laws/Rules", q: "Which administrative code chapter lists qualifications for licensure?", choices: ["64B3-5", "64B3-2", "64B3-7", "64B3-13"], correct: 0, exp: "64B3-5 covers qualifications for licensure across roles and specialties." },
  { id: 100, cat: "FL Laws/Rules", q: "If a specimen mix-up occurs, the FIRST best step is:", choices: ["Amend the report silently", "Notify provider without investigation", "Quarantine results, investigate root cause, and recollect as needed", "Delete all results"], correct: 2, exp: "Follow policy: quarantine, investigate (RCA), recollect if needed, and document CAPA." },
];

const CATEGORIES = Array.from(new Set(QB.map((x) => x.cat)));

function useTimer(start, running) {
  const [elapsed, setElapsed] = useState(0);
  const ref = useRef(null);
  React.useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => setElapsed(Date.now() - start), 250);
    return () => clearInterval(ref.current);
  }, [running, start]);
  return elapsed;
}

function formatMs(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h ? h + ":" : ""}${h ? String(m).padStart(2, "0") : m}:${String(sec).padStart(2, "0")}`;
}

export default function FloridaMLTPractice() {
  const [mode, setMode] = useState("practice"); // default to practice
  const [seed, setSeed] = useState(20251103);
  const [numQ, setNumQ] = useState(100); // default to all 100 as requested
  const [cats, setCats] = useState(() => new Set(CATEGORIES));
  const [shuffleChoices, setShuffleChoices] = useState(true);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [running, setRunning] = useState(true);
  const [answers, setAnswers] = useState({});
  const [showReview, setShowReview] = useState(false);

  const rng = useMemo(() => mulberry32(seed), [seed]);
  const filtered = useMemo(() => QB.filter((q) => cats.has(q.cat)), [cats]);

  const examSet = useMemo(() => {
    const selected = shuffle(filtered, rng).slice(0, Math.min(numQ, filtered.length));
    if (!shuffleChoices) return selected;
    return selected.map((q) => ({
      ...q,
      choices: shuffle(q.choices, rng),
      _correctChoice: q.choices[q.correct],
    })).map((q) => ({
      ...q,
      correct: q.choices.findIndex((c) => c === q._correctChoice),
    }));
  }, [filtered, numQ, shuffleChoices, rng]);

  const total = examSet.length;
  const correctCount = examSet.reduce((acc, q) => acc + (answers[q.id] === q.correct ? 1 : 0), 0);
  const elapsed = useTimer(startedAt ?? 0, running);

  const start = () => {
    setAnswers({});
    setShowReview(false);
    setStartedAt(Date.now());
    setRunning(true);
  };
  const finish = () => setRunning(false);
  const onPick = (qid, idx) => setAnswers((a) => ({ ...a, [qid]: idx }));
  const pct = total ? Math.round((correctCount / total) * 100) : 0;

  return (
    <div className="min-h-screen w-full bg-gray-50 text-gray-900">
      <div className="max-w-6xl mx-auto p-6">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Florida MLT Practice Exam — 100-Question Bank</h1>
            <p className="text-sm text-gray-600 mt-1">Interactive practice aligned to ASCP/AMT domains and Florida laws & rules. This is NOT the real exam.</p>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wide text-gray-500">Elapsed</div>
            <div className="text-xl font-semibold">{formatMs(elapsed)}</div>
          </div>
        </header>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl shadow p-4">
            <h2 className="font-semibold mb-2">Mode & Size</h2>
            <div className="flex gap-2 mb-3">
              <button className={`px-3 py-2 rounded-xl ${mode === "practice" ? "bg-black text-white" : "bg-gray-200"}`} onClick={() => setMode("practice")}>Practice</button>
              <button className={`px-3 py-2 rounded-xl ${mode === "exam" ? "bg-black text-white" : "bg-gray-200"}`} onClick={() => setMode("exam")}>Exam</button>
            </div>
            <label className="text-sm block mb-1">Number of Questions</label>
            <input type="range" min={10} max={100} value={numQ} onChange={(e) => setNumQ(parseInt(e.target.value))} className="w-full"/>
            <div className="text-sm text-gray-700">{numQ} selected</div>
          </div>

          <div className="bg-white rounded-2xl shadow p-4">
            <h2 className="font-semibold mb-2">Categories</h2>
            <div className="grid grid-cols-2 gap-2">
              {Array.from(CATEGORIES).map((c) => (
                <label key={c} className="flex gap-2 items-center">
                  <input type="checkbox" checked={cats.has(c)} onChange={(e) => {
                    setCats((prev) => {
                      const n = new Set(prev);
                      if (e.target.checked) n.add(c); else n.delete(c);
                      return n;
                    });
                  }}/>
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow p-4">
            <h2 className="font-semibold mb-2">All-Combinations Controls</h2>
            <label className="text-sm block mb-1">Permutation Seed</label>
            <input className="w-full border rounded-lg p-2" type="number" value={seed} onChange={(e) => setSeed(parseInt(e.target.value || 0))}/>
            <label className="mt-3 flex gap-2 items-center text-sm">
              <input type="checkbox" checked={shuffleChoices} onChange={(e) => setShuffleChoices(e.target.checked)}/>
              Shuffle answer choices each form
            </label>
            <p className="text-xs text-gray-600 mt-2">Change the seed to generate a new exam form (A/B/C/...). This provides effectively all combinations of question/choice ordering without duplicating content.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <button className="px-4 py-2 rounded-2xl bg-emerald-600 text-white" onClick={start}>Start / New Form</button>
          <button className="px-4 py-2 rounded-2xl bg-rose-600 text-white" onClick={finish}>Finish</button>
          <button className="px-4 py-2 rounded-2xl bg-gray-900 text-white" onClick={() => setShowReview((s) => !s)}>{showReview ? "Hide" : "Show"} Review</button>
          <div className="ml-auto text-sm">Score: <span className="font-semibold">{correctCount} / {total} ({pct}%)</span></div>
        </div>

        <div className="space-y-4">
          {examSet.map((q, idx) => (
            <div key={q.id} className="bg-white rounded-2xl shadow p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">Q{idx + 1}. <span className="text-gray-800">{q.q}</span></h3>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">{q.cat}</span>
              </div>
              <div className="mt-3 grid sm:grid-cols-2 gap-2">
                {q.choices.map((c, i) => {
                  const picked = answers[q.id] === i;
                  const correct = i === q.correct;
                  const state = showReview ? (correct ? "border-green-600" : picked ? "border-rose-600" : "border-gray-200") : picked ? "border-black" : "border-gray-200";
                  return (
                    <button key={i} onClick={() => onPick(q.id, i)} className={`text-left border ${state} rounded-xl p-3 hover:bg-gray-50`}>
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full border ${picked ? "bg-black text-white" : "bg-white"}`}>{String.fromCharCode(65 + i)}</span>
                        <span>{c}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
              {showReview && (
                <div className="mt-3 text-sm">
                  <div className="inline-block px-2 py-1 rounded-full bg-green-100 text-green-800">Answer: {String.fromCharCode(65 + q.correct)}</div>
                  <p className="mt-2 text-gray-700"><span className="font-semibold">Why:</span> {q.exp}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <footer className="mt-10 text-xs text-gray-600">
          <p>Study aid only. Original content mapped to public domains of MLT practice and Florida laws/rules. Not affiliated with any board or exam program.</p>
        </footer>
      </div>
    </div>
  );
}
