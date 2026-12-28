// Every empirical claim on the site is registered here and rendered into the
// Notes section. Sources are the ones cited in Vivida Pitch 2.0.
// `status: 'pending'` renders a visible marker so an unsourced figure cannot
// ship by accident. `url` is where a reader can check it.
export const NOTES = [
  {
    id: 1,
    claim:
      "Roughly 1 in 2 autistic children attempt to wander or elope from a safe setting.",
    source:
      "Anderson et al., Pediatrics, 2012. 49% attempted to elope after age 4.",
    url: "https://doi.org/10.1542/peds.2012-0762",
    status: "cited",
  },
  {
    id: 2,
    claim:
      "Among autistic children who went missing, 65% had a close call with traffic and 24% with drowning.",
    source:
      "Anderson et al., Pediatrics, 2012. Close calls among children who went missing.",
    url: "https://doi.org/10.1542/peds.2012-0762",
    status: "cited",
  },
  {
    id: 3,
    claim:
      "Most families who deal with wandering have never tried an ID. 24% had ever used an ID bracelet or shoe tag, 7% a MedicAlert bracelet and 6% a GPS tracker.",
    source:
      "Andersen et al., Journal of Autism and Developmental Disorders, 2020. 526 caregivers who reported wandering, or steps to prevent it, in the past two years.",
    url: "https://doi.org/10.1007/s10803-019-03961-x",
    status: "cited",
  },
  {
    id: 4,
    claim: "7.4 million Americans aged 65 and over live with Alzheimer's.",
    source: "Alzheimer's Association, 2026 Facts and Figures.",
    url: "https://www.alz.org/facts-and-figures",
    status: "cited",
  },
  {
    id: 5,
    claim:
      "In a study of 325 people with dementia who went missing, about 30% were found dead.",
    source:
      "Rowe et al., BMC Geriatrics, 2011. Sample drawn from news reports, so it over-represents severe outcomes.",
    url: "https://doi.org/10.1186/1471-2318-11-28",
    status: "cited",
  },
  {
    id: 6,
    claim:
      "Visible assistive and medical devices mark the wearer as different, and some people refuse to wear them for that reason.",
    source: "Shinohara and Wobbrock, Proceedings of CHI, 2011.",
    url: "https://doi.org/10.1145/1978942.1979044",
    status: "cited",
  },
  {
    id: 7,
    claim: "1 in 31 eight-year-olds in the United States has autism.",
    source: "CDC, MMWR, 2025, reporting 2022 data.",
    url: "https://www.cdc.gov/mmwr/volumes/74/ss/ss7402a1.htm",
    status: "cited",
  },
  {
    id: 8,
    claim:
      "We think children with sensory sensitivities and people with dementia take off things that bother their skin.",
    source:
      "30+ student interviews completed. The caregiver survey closed on December 18, 2026, and its results are in review.",
    status: "pending",
  },
  {
    id: 9,
    claim:
      "Competitor pricing: MedicAlert $35–75/yr membership, MyID $2.99/mo, Road ID Kidsafe $29.99 plus $19.99/yr.",
    source:
      "Company websites (MedicAlert, MyID, Road ID), checked November 2026.",
    status: "cited",
  },
  {
    id: 10,
    claim:
      "How well a phone reads the NFC tag depends on the model and operating system, so the band also has a large QR code.",
    source:
      "Vivida internal testing. The band and its mold exist as 3D designs, and neither has been made. We haven't yet measured how often a tap works or how long it takes to reach the information.",
    status: "internal",
  },
];
