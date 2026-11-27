// ============================================================================
// FILE: cases.js — 10-CASE PCNL CURRICULUM (v8.0 PRO SYNCED COORDINATES)
// ============================================================================
const CASES = [
  {
    name: "Case 1: Standard Pelvic + Lower-Pole Stone (Hydronephrotic)",
    clinicalBrief: "2.2 cm pelvic stone + 1.1 cm lower-pole stone in a hydronephrotic Brödel-type kidney.",
    casePearl: "Use the Hybrid Technique: lock Plane 1 on the 0° AP view along the infundibular line, then swing to 30° Bull's Eye to dial in your 30° pitch.",
    profPlaybook: {
      trap: "Entering the Lower-Medial (sub-apical) calyx by mistake—its narrow 6.5mm neck and 48° angle cause high scope torque.",
      trick: "The 'Saline Ballooning' Sign: Click [Saline Distend] via the ureteral catheter before puncturing; distending the lower-lateral cup makes transpapillary entry effortless.",
      steps: [
        "1. Lock [Resp: Insp Hold] and click [Saline Distend].",
        "2. At [0° AP], align Point B along the lower-lateral infundibular axis.",
        "3. Rotate C-arm to [30° Bull's Eye], align hub over tip, and punch through fascia.",
        "4. Return to [0° AP], watch the calyceal cup dimple, pop into the lumen, and click [Pull Stylet]."
      ]
    },
    pelvis: { x: 60, y: 0, z: 84 },
    calyces: {
      lower_lat: { label: "Lower-Lateral Post. (Primary)", x: 80, y: -12, z: 68, axialDeg: 30, coronalDeg: 31, neckW: 10, cupR: 8.0, reachPct: 92, calyxNote: "GOLD STANDARD: Wide 10mm neck and gentle slope clear both pelvis and lower pole." },
      lower_med: { label: "Lower-Medial Sub-Apical", x: 69, y: -22, z: 71, axialDeg: 20, coronalDeg: 67.5, neckW: 6.5, cupR: 6.5, reachPct: 64, calyxNote: "TRAP: Steep medial angle and narrow 6.5mm neck near paraspinal muscle." },
      middle:    { label: "Middle Posterior", x: 79, y: 11, z: 69, axialDeg: 28, coronalDeg: -30, neckW: 9.0, cupR: 7.5, reachPct: 88, calyxNote: "GOOD ALTERNATIVE: Great for the pelvic stone, though reaching acutely into the lower pole can be tight." },
      upper:     { label: "Upper-Pole Compound", x: 74, y: 32, z: 65, axialDeg: 22, coronalDeg: -8, neckW: 11, cupR: 8.5, reachPct: 95, calyxNote: "UNNECESSARY SUPRACOSTAL: Subcostal lower-lateral access already clears 92%." }
    },
    antCalyx: { x: 88, y: -10, z: 95 },
    rib12Y: 22, pleuraY: 38, stoneType: "pelvic_and_lower", defaultCalyx: "lower_lat"
  },
  {
    name: "Case 2: Complete Branched Staghorn (52° Steep Neck — Dog-Leg Trap)",
    clinicalBrief: "Complete radio-opaque staghorn cast filling the pelvis and calyceal infundibula; lower neck is steep (52.5°) and narrow (5.5mm).",
    casePearl: "Never use a 0° horizontal Bull's Eye on a 52° lower-pole staghorn—it creates a 52° roof-entry dog-leg where guidewires bounce off the impacted stone!",
    profPlaybook: {
      trap: "The 'Pure Bull's Eye Roof-Entry Trap': entering at CC=0cm / Coronal=0° hits the side wall of the 52° lower infundibulum at a sharp angle, making wire passage past the staghorn impossible.",
      trick: "Caudal-Offset Triangulation OR Upper-Pole Gateway: Either drop Point B far caudally (CC = -3.9cm) and aim +52.5° cephalad straight up the neck, OR switch target to the Upper-Pole Compound Calyx (96% reach straight down the staghorn axis!).",
      steps: [
        "1. Lock [Resp: Insp Hold] and click [Saline Distend] to open a fluid space around the impacted staghorn cast.",
        "2. At [0° AP], drop Point B caudally to L=3.0cm, CC=-3.9cm and set Coronal Aim to +52.5° (matching the steep neck!).",
        "3. Tilt C-arm to [30° Ceph] to see the needle elongated in profile and set Pitch to ~36.0°.",
        "4. Advance coaxially to 84mm into the papillary tip and click [Pull Stylet]."
      ]
    },
    pelvis: { x: 58, y: 4, z: 86 },
    calyces: {
      lower_lat: { label: "Lower-Lateral Post. (52° Neck)", x: 78, y: -22, z: 68, axialDeg: 36, coronalDeg: 52.5, neckW: 5.5, cupR: 6.5, reachPct: 78, calyxNote: "DOG-LEG TRAP: Requires caudal Point B (CC=-3.9cm) and +52.5° cephalad aim!" },
      lower_med: { label: "Lower-Medial Sub-Apical", x: 68, y: -24, z: 72, axialDeg: 22, coronalDeg: 70.5, neckW: 5.0, cupR: 6.0, reachPct: 52, calyxNote: "CONTRAINDICATED: Extreme hairpin angle and 5mm stenotic neck plugged by stone." },
      middle:    { label: "Middle Posterior", x: 78, y: 13, z: 70, axialDeg: 32, coronalDeg: -24, neckW: 8.0, cupR: 7.0, reachPct: 84, calyxNote: "SECONDARY TRACT: Debulks central pelvis only." },
      upper:     { label: "Upper-Pole Compound", x: 72, y: 35, z: 66, axialDeg: 24, coronalDeg: -8, neckW: 11.5, cupR: 8.5, reachPct: 96, calyxNote: "MASTER GATEWAY (96% REACH): Looks straight down the entire staghorn axis!" }
    },
    antCalyx: { x: 89, y: -12, z: 96 },
    rib12Y: 24, pleuraY: 40, stoneType: "staghorn", defaultCalyx: "lower_lat"
  },
 {
    name: "Case 3: High-Riding Kidney Under 12th Rib (Subcostal Cephalad Triangulation)",
    clinicalBrief: "High-lying kidney (pelvis sits behind the 12th rib) where the lower-lateral posterior calyx sits directly beneath the 12th rib shadow.",
    casePearl: "A direct coaxial Bull's Eye strikes the 12th rib. Lock Full Inspiration (Insp Hold), place Point B 2 cm caudally below the rib (CC = -2.0 cm), and triangulate +26.5° cephalad straight up the lower infundibulum into the high pelvis!",
    profPlaybook: {
      trap: "Attempting a direct 30° Bull's Eye at CC=0cm strikes the 12th rib periosteum or lacerates the subcostal artery running in the inferior groove of the 12th rib.",
      trick: "Subcostal Cephalad Triangulation: Use Full Inspiration (Insp Hold) to push the high kidney down 8mm, place Point B 2.0cm caudal to the rib (CC = -2.0cm), and angle +26.5° cephalad coaxially up the neck!",
      steps: [
        "1. Lock [Resp: Insp Hold] so the diaphragm pushes the high kidney 8mm caudally below the 12th rib.",
        "2. Place Point B subcostally at CC=-2.0cm and lock Coronal Aim (+26.5°) straight up the infundibular neck on [0° AP].",
        "3. Click [30° Ceph] to elongate the needle in profile and dial in Pitch.",
        "4. Advance coaxially beneath the 12th rib into the papilla (<3° dog-leg!) and click [Pull Stylet]."
      ]
    },
    pelvis: { x: 60, y: 26, z: 84 },
    calyces: {
      lower_lat: { label: "High Lower-Lat. Calyx (Under 12th Rib)", x: 80, y: 16, z: 68, axialDeg: 26, coronalDeg: 26.5, neckW: 9.0, cupR: 7.5, reachPct: 90, forceSubcostal: true, calyxNote: "TRUE TRIANGULATION TARGET: Sits under 12th rib & drains UPWARD (+26.5°) into the high pelvis! Enter at CC=-2.0cm on Insp Hold and angle upward (<3° dog-leg!)." },
      lower_med: { label: "Inferior Sub-Apical", x: 71, y: 6, z: 72, axialDeg: 18, coronalDeg: 61, neckW: 6.5, cupR: 6.5, reachPct: 68, calyxNote: "LOW REACH: Below the rib, but steep 61° medial neck limits rigid scope access." },
      middle:    { label: "High Middle Posterior", x: 80, y: 28, z: 68, axialDeg: 28, coronalDeg: -5.5, neckW: 9.0, cupR: 7.5, reachPct: 88, supracostal: true, calyxNote: "HIGH INTERCOSTAL MIDDLE CALYX: Sits above the 12th rib in this high-riding kidney." },
      upper:     { label: "Very High Upper-Pole (10-11 ICS Trap)", x: 74, y: 42, z: 65, axialDeg: 22, coronalDeg: -8, neckW: 10.5, cupR: 8.0, reachPct: 92, supracostal: true, calyxNote: "HIGH PLEURAL RISK: In a high-riding kidney, the upper pole sits dangerously high near the 11th rib!" }
    },
    antCalyx: { x: 88, y: 18, z: 93 },
    rib12Y: 18, pleuraY: 36, stoneType: "calyceal_high", defaultCalyx: "lower_lat"
  },
  {
    name: "Case 4: Supracostal Upper-Pole Staghorn (11th–12th ICS Pleural Trap)",
    clinicalBrief: "Upper-pole compound staghorn extending down the renal pelvis into the UPJ/proximal ureter.",
    casePearl: "Always hug the SUPERIOR (upper) border of the 12th rib in Full Expiration—never the inferior border of the 11th rib where the subcostal artery and pleura sit!",
    profPlaybook: {
      trap: "Puncturing on Inspiration (pulls the lung down -> hydrothorax!) OR puncturing from below the 12th rib (creates a 45° upward hairpin kink against the downward-draining upper infundibulum).",
      trick: "'Skate the Top Edge of the 12th Rib in Expiration': Lock [Exp Hold] so the lung retracts cephalad, and place Point B right on the upper border of the 12th rib aiming straight down the ureter!",
      steps: [
        "1. Lock [Resp: Exp Hold] (CRITICAL: retracts the lung/pleura above the lower 11-12 ICS).",
        "2. Place Point B directly on the upper border of the 12th rib (L=2.8cm, CC=-0.1cm).",
        "3. Rotate to [+24° Axial], set steeper Pitch (~23.5°), and skate over the top edge of the 12th rib.",
        "4. Advance to 70mm into the upper compound papilla (98% reach!) and click [Pull Stylet]."
      ]
    },
    pelvis: { x: 58, y: 2, z: 82 },
    calyces: {
      lower_lat: { label: "Lower-Lateral Post.", x: 80, y: -14, z: 69, axialDeg: 28, coronalDeg: 36, neckW: 7.0, cupR: 7.0, reachPct: 62, calyxNote: "POOR REACH (62%): Cannot reach the upper compound calyces or UPJ extension." },
      lower_med: { label: "Lower-Medial Post.", x: 70, y: -22, z: 72, axialDeg: 20, coronalDeg: 63.5, neckW: 6.0, cupR: 6.0, reachPct: 50, calyxNote: "WRONG POLE: Narrow neck far from upper staghorn." },
      middle:    { label: "Middle Posterior", x: 78, y: 10, z: 68, axialDeg: 26, coronalDeg: -22, neckW: 8.5, cupR: 7.5, reachPct: 76, calyxNote: "PARTIAL REACH: Clears pelvis but misses upper calyceal branches." },
      upper:     { label: "Upper-Pole Compound (11-12 ICS)", x: 74, y: 24, z: 64, axialDeg: 24, coronalDeg: -8, neckW: 11.5, cupR: 8.5, reachPct: 98, supracostal: true, calyxNote: "GOLD STANDARD (98% REACH): Straight-line coaxial access down upper pole, pelvis, and UPJ!" }
    },
    antCalyx: { x: 84, y: -8, z: 92 },
    rib12Y: 18, pleuraY: 35, stoneType: "upper_staghorn", defaultCalyx: "upper"
  },
  {
    name: "Case 5: Morbid Obesity (10.4cm Depth) + Ant/Post Calyx Overlap",
    clinicalBrief: "BMI 44 patient (104 mm calyceal depth!) where the anterior (128 mm) and posterior (104 mm) lower calyces overlap on 0° AP.",
    casePearl: "In a prone patient, heavy iodinated contrast sinks to the ANTERIOR calyces, while injected AIR floats up to the POSTERIOR calyces!",
    profPlaybook: {
      trap: "Mistaking the dark, contrast-filled anterior calyx (128mm deep) for the posterior calyx on 0° AP—AND pivoting the needle deep in the 10cm fat pannus, which bows the thin 18G shaft.",
      trick: "The '5mL Air-Pyelogram' & 40° Lateral Eye: Click [5mL Air Bolus]! Because the patient is prone, the bright air bubble rises into the POSTERIOR calyx only. Then rotate the C-arm to +40° Axial to separate the posterior cup from the anterior calyx!",
      steps: [
        "1. Click [5mL Air Bolus] to float bright air into the true posterior calyx, and lock [Resp: Insp Hold].",
        "2. Rotate C-arm to +40° Axial to separate the overlapping anterior and posterior calyces.",
        "3. Set Point B at L=5.5cm, CC=-2.8cm, Coronal=+26.5°, and Pitch=30.5°.",
        "4. Advance straight to 121mm without deep pivoting (if redirecting, retract <24mm first!) and click [Pull Stylet]."
      ]
    },
    pelvis: { x: 60, y: 0, z: 120 },
    calyces: {
      lower_lat: { label: "Lower-Lateral Post. (10.4cm Deep)", x: 80, y: -10, z: 104, axialDeg: 40, coronalDeg: 26.5, neckW: 9.0, cupR: 8.0, reachPct: 88, calyxNote: "DEEP 104MM TARGET: Use [5mL Air Bolus] + 40° Axial C-arm rotation to separate from anterior calyx." },
      lower_med: { label: "Lower-Medial Post.", x: 70, y: -20, z: 107, axialDeg: 24, coronalDeg: 63.5, neckW: 6.5, cupR: 6.5, reachPct: 60, calyxNote: "107MM DEEP + STEEP KINK: High risk of sheath kinking in thick pannus." },
      middle:    { label: "Middle Posterior", x: 78, y: 14, z: 105, axialDeg: 34, coronalDeg: -38, neckW: 8.5, cupR: 7.5, reachPct: 85, calyxNote: "GOOD ALTERNATIVE: 34° axial profile, 105mm depth." },
      upper:     { label: "Upper-Pole Compound", x: 72, y: 32, z: 102, axialDeg: 24, coronalDeg: -8, neckW: 10.5, cupR: 8.0, reachPct: 92, supracostal: true, calyxNote: "HIGH PLEURAL RISK IN OBESITY: Prefer subcostal access in BMI >40." }
    },
    antCalyx: { x: 83, y: -9, z: 128 },
    rib12Y: 22, pleuraY: 38, stoneType: "pelvic_and_lower", defaultCalyx: "lower_lat"
  },
  {
    name: "Case 6: Horseshoe / Malrotated Kidney (Posteromedial Calyces)",
    clinicalBrief: "Horseshoe kidney with midline isthmus; failed rotation leaves the pelvis anterior and calyces pointing posteromedially (12°–18° axial).",
    casePearl: "Never puncture the lower pole of a horseshoe kidney—it is fused to the midline isthmus over the great vessels! The Upper Posterolateral Calyx is SUBCOSTAL, superficial (62mm), and gives 97% reach!",
    profPlaybook: {
      trap: "Targeting the lower pole (sits deep at 74–78mm and medially at x=56–62mm next to the spine/erector spinae) or using a standard 35° lateral puncture (misses the 18° posteromedial calyx).",
      trick: "The Subcostal Upper-Pole Horseshoe Gateway: Because the isthmus tethers the kidney caudally during embryology, the Upper-Pole Calyx sits BELOW the 12th rib (Subcostal!) and only 62mm deep! Use a steep, medial 18° pitch on Insp Hold.",
      steps: [
        "1. Select Target: Upper Posterolateral (Subcostal!) and lock [Resp: Insp Hold].",
        "2. Because the kidney is malrotated (18° axial), keep Point B medial: L=2.0cm, CC=+0.3cm, Coronal=-8°.",
        "3. Use a steep Pitch of ~18.0° (check +18° Axial C-arm view for end-on profile!).",
        "4. Advance only 65mm (superficial upper pole!) into the papilla and click [Pull Stylet]."
      ]
    },
    pelvis: { x: 52, y: -6, z: 92 },
    calyces: {
      lower_lat: { label: "Lower Isthmus Calyx (Medial Trap)", x: 62, y: -22, z: 74, axialDeg: 16, coronalDeg: 58, neckW: 7.0, cupR: 6.5, reachPct: 65, calyxNote: "ISTHMUS TRAP: Tethered medially over the great vessels with poor pelvic reach." },
      lower_med: { label: "Deep Isthmus Calyx", x: 56, y: -26, z: 78, axialDeg: 12, coronalDeg: 78.5, neckW: 6.0, cupR: 6.0, reachPct: 55, calyxNote: "DANGEROUSLY MEDIAL: Sits at x=56mm in the paraspinal zone." },
      middle:    { label: "Middle Posteromedial Calyx", x: 68, y: 0, z: 66, axialDeg: 14, coronalDeg: -20.5, neckW: 9.0, cupR: 7.5, reachPct: 88, calyxNote: "ACCEPTABLE: Requires steep 14° posteromedial trajectory." },
      upper:     { label: "Upper Posterolateral (Subcostal!)", x: 70, y: 16, z: 62, axialDeg: 18, coronalDeg: -8, neckW: 11.5, cupR: 8.5, reachPct: 97, supracostal: false, calyxNote: "GOLD STANDARD IN HORSESHOE: Subcostal, superficial (62mm), and 97% reach!" }
    },
    antCalyx: { x: 78, y: -8, z: 96 },
    rib12Y: 28, pleuraY: 42, stoneType: "horseshoe", defaultCalyx: "upper"
  },
  {
    name: "Case 7: Calyceal Diverticulum (Obliterated Neck — Stone-Guided Puncture)",
    clinicalBrief: "1.4 cm stone inside a middle posterior calyceal diverticulum with a completely obliterated neck—retrograde contrast CANNOT enter the diverticulum!",
    casePearl: "Notice on the C-arm that the middle diverticular calyx has NO contrast—only the radio-opaque stone is visible! Aim directly at the stone (or use Tab 3: Ultrasound) and click [Inject Contrast] ANTEGRADE once inside!",
    profPlaybook: {
      trap: "Clicking [Saline Distend] expecting retrograde contrast to fill the diverticulum (the neck is sealed shut!), or missing the tiny 5.0mm cavity by >4mm.",
      trick: "Direct Stone-Guided Puncture & Antegrade Opacification: Aim directly at the isolated stone on 0° AP and 30° Ceph (or Tab 3: Real B-Mode Ultrasound). Once your tip hits the stone at 72mm, click [Inject Contrast] to opacify the diverticulum directly through your needle!",
      steps: [
        "1. Observe the C-arm: the middle diverticulum shows a solitary stone with NO retrograde contrast cup.",
        "2. Lock [Resp: Insp Hold], set Point B at L=3.4cm, CC=+0.1cm, and aim Coronal=-1.5° straight at the stone.",
        "3. Switch to [30° Ceph] (or Tab 3: Real Ultrasound), set Pitch to ~28.0°, and advance to 72mm until you hit the stone.",
        "4. Click [Inject Contrast] to watch the diverticulum light up antegrade, then click [Pull Stylet]!"
      ]
    },
    pelvis: { x: 58, y: 0, z: 82 },
    calyces: {
      lower_lat: { label: "Normal Lower-Lateral Post.", x: 78, y: -14, z: 68, axialDeg: 30, coronalDeg: 35, neckW: 9.0, cupR: 7.5, reachPct: 40, calyxNote: "WRONG TARGET: Cannot reach the stone because the middle diverticular neck is sealed shut!" },
      lower_med: { label: "Lower-Medial Post.", x: 68, y: -22, z: 72, axialDeg: 20, coronalDeg: 65.5, neckW: 6.0, cupR: 6.0, reachPct: 35, calyxNote: "WRONG TARGET: No access to the middle diverticulum." },
      middle:    { label: "Calyceal Diverticulum (Stone-Only!)", x: 81, y: 9, z: 64, axialDeg: 28, coronalDeg: -1.5, neckW: 2.0, cupR: 5.0, reachPct: 99, isDiverticulum: true, calyxNote: "DIRECT STONE TARGET (5mm Cup): Unopacified on retrograde pyelogram! Aim directly at the stone and click [Inject Contrast] once inside." },
      upper:     { label: "Upper-Pole Compound", x: 74, y: 30, z: 65, axialDeg: 22, coronalDeg: -8, neckW: 10.0, cupR: 8.0, reachPct: 45, supracostal: true, calyxNote: "WRONG TARGET: Cannot cross the obliterated diverticular neck." }
    },
    antCalyx: { x: 88, y: 8, z: 92 },
    rib12Y: 22, pleuraY: 38, stoneType: "diverticulum", defaultCalyx: "middle"
  },
  {
    name: "Case 8: Emaciated Patient (4.8cm Shallow Depth) + Retrorenal Colon Trap",
    clinicalBrief: "BMI 17 patient with minimal retroperitoneal fat (papilla is only 48mm deep!) and a retrorenal colon wrapped behind the lateral flank (x > 104mm).",
    casePearl: "Look at the radiolucent Colon Gas on the C-arm and the red line on the Flank Map: the Retrorenal Colon encroaches medially to x = 104mm! Keep Point B medial (L <= 2.4cm) and stop at 54mm!",
    profPlaybook: {
      trap: "Using a standard 4cm lateral skin offset (goes straight through the retrorenal colon!) or advancing to 75mm depth out of habit (skewers the anterior renal wall at 48mm depth!).",
      trick: "Steep Medial-Window Puncture: Spot the bright colonic gas loop on the C-arm! Keep Point B medial (L = 2.0–2.2cm, safely medial to the colon), use a steeper ~26° pitch, and stop at 54mm!",
      steps: [
        "1. Spot the Retrorenal Colon Gas on the C-arm & Flank Map encroaching to x=104mm!",
        "2. Lock [Resp: Insp Hold] and keep Point B medial at L=2.0cm, CC=-1.2cm (Coronal=+31°).",
        "3. Check [30° Bull's Eye] or [30° Ceph] (Left-to-Right parallax!), set Pitch to ~26.0°, and advance slowly—the papilla is only at 53mm!",
        "4. Stop at 53mm inside the shallow papilla and click [Pull Stylet]."
      ]
    },
    pelvis: { x: 58, y: 0, z: 62 },
    calyces: {
      lower_lat: { label: "Shallow Lower-Lateral (48mm Deep)", x: 78, y: -12, z: 48, axialDeg: 26, coronalDeg: 31, neckW: 9.5, cupR: 7.5, reachPct: 92, calyxNote: "SHALLOW 48MM TARGET: Keep L <= 2.4cm (medial to retrorenal colon!) and stop at 54mm depth." },
      lower_med: { label: "Lower-Medial Post.", x: 68, y: -20, z: 52, axialDeg: 18, coronalDeg: 63.5, neckW: 6.5, cupR: 6.5, reachPct: 66, calyxNote: "SAFE FROM COLON BUT STEEP NECK." },
      middle:    { label: "Middle Posterior (49mm Deep)", x: 77, y: 10, z: 49, axialDeg: 28, coronalDeg: -27.5, neckW: 9.0, cupR: 7.5, reachPct: 89, calyxNote: "SHALLOW ALTERNATIVE: Keep L <= 2.5cm to clear the lateral colon." },
      upper:     { label: "Upper-Pole Compound", x: 73, y: 30, z: 47, axialDeg: 22, coronalDeg: -8, neckW: 10.5, cupR: 8.0, reachPct: 94, supracostal: true, calyxNote: "VERY SHALLOW (47mm): Unnecessary supracostal risk." }
    },
    antCalyx: { x: 86, y: -10, z: 72 },
    rib12Y: 22, pleuraY: 38, stoneType: "retrorenal_colon", defaultCalyx: "lower_lat"
  },
  {
    name: "Case 9: Complete Bifid / Duplex Renal Pelvis (Moiety Isolation Trap)",
    clinicalBrief: "Duplex kidney with a Y-shaped bifid pelvis split into upper and lower moieties with stones in the central confluence and upper pelvis.",
    casePearl: "Look at the Y-shaped bifid pelvis on the C-arm: puncturing the lower pole traps you in the lower moiety (48% reach) because a rigid scope cannot make the U-turn across the bifid carina!",
    profPlaybook: {
      trap: "Habitually choosing the lower-pole calyx—in a bifid system, the lower infundibulum joins the ureter below the pelvic carina at a steep angle, isolating you from the upper moiety.",
      trick: "The Central Confluence Middle-Calyx Shot: Target the Middle Posterior Calyx, which aims straight into the Y-junction confluence of both moieties (91% reach) while staying 100% subcostal!",
      steps: [
        "1. Select Target: Middle Posterior (Central Confluence) and lock [Resp: Insp Hold].",
        "2. At [0° AP], place Point B along the middle infundibular axis (L=3.5cm, CC=+0.6cm).",
        "3. Rotate to [+28° Bull's Eye], set Pitch to ~28.0°, and advance to 76mm.",
        "4. Pop into the middle papilla aiming straight into the bifid confluence and click [Pull Stylet]."
      ]
    },
    pelvis: { x: 56, y: 2, z: 84 },
    calyces: {
      lower_lat: { label: "Lower-Moiety Post. (Isolated!)", x: 80, y: -18, z: 69, axialDeg: 30, coronalDeg: 40, neckW: 6.5, cupR: 7.0, reachPct: 48, calyxNote: "BIFID TRAP (48% REACH): Isolated in lower moiety; cannot cross the bifid carina into the upper pelvis!" },
      lower_med: { label: "Lower-Medial Sub-Apical", x: 69, y: -25, z: 72, axialDeg: 20, coronalDeg: 64, neckW: 5.5, cupR: 6.0, reachPct: 40, calyxNote: "ISOLATED LOWER LIMB (40% REACH)." },
      middle:    { label: "Middle Posterior (Central Confluence)", x: 79, y: 6, z: 67, axialDeg: 28, coronalDeg: -10, neckW: 10.0, cupR: 8.0, reachPct: 91, calyxNote: "GOLD STANDARD FOR BIFID PELVIS (91% REACH): Aims straight into the Y-confluence of both moieties!" },
      upper:     { label: "Upper-Moiety Compound", x: 74, y: 30, z: 64, axialDeg: 22, coronalDeg: -8, neckW: 11.0, cupR: 8.5, reachPct: 95, supracostal: true, calyxNote: "SUPRACOSTAL OPTION: Reaches upper moiety and common UPJ." }
    },
    antCalyx: { x: 88, y: 4, z: 94 },
    rib12Y: 22, pleuraY: 38, stoneType: "bifid", defaultCalyx: "middle"
  },
  {
    name: "Case 10: Solitary Hypermobile 'Floating' Kidney (Zero-Torque & Tenting Trap)",
    clinicalBrief: "Anatomically solitary kidney with loose perinephric fat (hypermobile—pushes away by 7.5mm when touched!) and narrow 6.0mm infundibular necks.",
    casePearl: "Watch the C-arm when your needle reaches 50mm: because this solitary kidney is hypermobile, it slides medially away from your needle unless you stiffen it with [Saline Distend]!",
    profPlaybook: {
      trap: "Advancing without [Saline Distend] (the hypermobile kidney slides away from the needle tip!), pivoting deep past 42mm (slicing the solitary kidney!), or having a >12° dog-leg.",
      trick: "Hydro-Stiffening & Zero-Torque Coaxial Lock: Click [Saline Distend] to turgidly pressurize the collecting system (preventing renal displacement!), lock Insp Hold, and hit dead-center with <10° dog-leg.",
      steps: [
        "1. MUST click [Saline Distend] to stiffen the hypermobile kidney and lock [Resp: Insp Hold].",
        "2. At [0° AP], align Point B along the lower-lateral infundibular axis (L=3.5cm, CC=-1.8cm).",
        "3. Check [30° Bull's Eye], set Pitch to ~30.0° (never pivot once deeper than 42mm!), and advance to 79mm.",
        "4. Pop cleanly through the center of the papilla (<3mm error) and click [Pull Stylet]."
      ]
    },
    pelvis: { x: 59, y: 0, z: 85 },
    calyces: {
      lower_lat: { label: "Lower-Lateral Post. (6mm Narrow Neck)", x: 80, y: -11, z: 68, axialDeg: 30, coronalDeg: 27.5, neckW: 6.0, cupR: 6.5, reachPct: 90, calyxNote: "SOLITARY KIDNEY TARGET: Click [Saline Distend] to stop kidney displacement and keep Dog-Leg <12°!" },
      lower_med: { label: "Lower-Medial Post.", x: 69, y: -21, z: 72, axialDeg: 20, coronalDeg: 64.5, neckW: 5.0, cupR: 5.5, reachPct: 58, calyxNote: "HIGH BLEED RISK: Steep torque in a solitary kidney." },
      middle:    { label: "Middle Posterior (6mm Neck)", x: 79, y: 10, z: 68, axialDeg: 28, coronalDeg: -26.5, neckW: 6.0, cupR: 6.5, reachPct: 88, calyxNote: "SAFE COAXIAL ALTERNATIVE: Requires [Saline Distend] to prevent kidney push-away." },
      upper:     { label: "Upper-Pole Compound", x: 74, y: 31, z: 65, axialDeg: 22, coronalDeg: -8, neckW: 8.5, cupR: 7.5, reachPct: 93, supracostal: true, calyxNote: "AVOID SUPRACOSTAL IN SOLITARY KIDNEY." }
    },
    antCalyx: { x: 88, y: -9, z: 95 },
    rib12Y: 22, pleuraY: 38, stoneType: "hypermobile", defaultCalyx: "lower_lat"
  }
];

const state = {
  caseIdx: 0, targetKey: 'lower_lat', coachMode: 'hybrid', stage: 1, workbench: 'anatomy',
  soundOn: false, lastPopZone: 'none', blindMode: false, blindRevealed: false, examMode: false,
  diverticulumOpacified: false, contFluoro: true, pedalDown: false, lihDirty: true, fluoroSec: 0,
  cArmAx: 0, cArmOb: 0, airBolus: false, hydro: false, respMode: 'insp', tidalPhase: 0,
  clampOn: true, pointAMarked: true, latCm: 3.5, ccCm: -1.0, corDeg: 0.0, pitchDeg: 22.0, depthMm: 0,
  blushClouds: [], styletPulled: false, terumoTorqueDeg: 180, wireAdvMm: 0, wireInPelvis: false,
  kumpeAdvanced: false, stiffWireExchanged: false, dilPitchDeg: 32.0, rodDepthMm: 0, sheathDepthMm: 0,
  wireKinked: false, scopeSweepDeg: 0, visited0AP: true, visited30Ax: false, visited30Ob: false,
  autoPlaying: false, autoSteps: [], autoStepIdx: 0, autoStepTimer: 0, autoSpeed: 1.0
};

let audioCtx = null;
function playTactilePop(type) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    if (type === 'skin') { osc.frequency.setValueAtTime(240, now); osc.frequency.exponentialRampToValueAtTime(90, now + 0.045); gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045); osc.start(now); osc.stop(now + 0.05); }
    else if (type === 'fascia') { osc.type = 'triangle'; osc.frequency.setValueAtTime(170, now); osc.frequency.exponentialRampToValueAtTime(55, now + 0.075); gain.gain.setValueAtTime(0.35, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075); osc.start(now); osc.stop(now + 0.08); }
    else if (type === 'papilla') { osc.type = 'sine'; osc.frequency.setValueAtTime(320, now); osc.frequency.exponentialRampToValueAtTime(110, now + 0.09); gain.gain.setValueAtTime(0.30, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09); osc.start(now); osc.stop(now + 0.095); }
  } catch (e) {}
}

function toggleSound() {
  state.soundOn = !state.soundOn;
  const b = document.getElementById('soundBtn');
  b.textContent = `Audio: ${state.soundOn ? 'ON' : 'OFF'}`;
  b.classList.toggle('active', state.soundOn);
}
// === END OF FILE cases.js ===
