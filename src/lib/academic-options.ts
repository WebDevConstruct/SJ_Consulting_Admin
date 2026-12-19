


type InputProps = {
    id : string;
    isDropdown : boolean;
    dropdown : Array<string>;
    inputType: string;
    label : string

}

 const InputArray = [
    {id : "s_combination", label : "Subject Combination", inputType : "text",
  isDropdown : true,
   dropdown : [""]
},
                 {id : "college",
                     label : "College of Choice",
                     inputType : "text",
                      isDropdown : true, 
                      dropdown : ["University of Lagos (UNILAG)"]},

                    {id : "faculty",
                         label : "Faculty of Choice", 
                         inputType : "text",
                         isDropdown : true, 
                         dropdown : ["Arts", "Education", , "Basic Medical Sciences", "Pharmacy",
                             "Dental Sciences", "Engineering",  "Clinical sciences", "Management Sciences",
                              "Environmental Sciences", "Law", "Sciences", "Social Sciences"],
                            },
                                 {id : "department",
                                     label : "Department of Choice",
                                      inputType : "text",
                         isDropdown : true,
                          dropdown: [""]
                            }
]

const facultyDepartments = {
  facultyOfArts: [
    "Creative Arts",
    "English Language",
    "European Languages (French, Russian, German)",
    "History & International Studies",
    "Linguistics, African and Asian Studies (Linguistics/Igbo, Linguistics/Yoruba, Chinese, Linguistics)",
    "Philosophy",
    "Christian Religious Studies",
    "Islamic Studies"
  ],
  facultyOfBasicMedicalSciences: [
    "Pharmacology",
    "Physiology",
    "Medical Laboratory Science"
  ],
  facultyOfClinicalSciences: [
    "Anatomy",
    "Medicine & Surgery",
    "Nursing",
    "Physiotherapy",
    "Radiography"
  ],
facultyOfCommunicationStudies: [
  "Mass Communication"
],
  facultyOfDentalSciences: [
    "Dentistry"
  ],
  facultyOfEducation: [
    "Science & Technology Education (Biology, Chemistry, Integrated Science, Mathematics, Physics, Technology Education, Home Economics)",
    "Adult and Continuing Education",
    "Educational Administration",
    "Human Kinetics & Health Education",
    "Educational Foundations (Guidance & Counseling)",
    "Special Needs Education",
    "Arts & Social Sciences Education (Christian Religion Studies, English, French, Geography, History, Igbo, Islamic Studies, Yoruba, Early Childhood Education, Business Education, Education Economics)"
  ],
  facultyOfEngineering: [
    "Biomedical Engineering",
    "Chemical Engineering",
    "Civil & Environmental Engineering",
    "Computer Engineering",
    "Electrical/Electronics Engineering",
    "Mechanical Engineering",
    "Metallurgical & Materials Engineering",
    "Petroleum & Gas Engineering",
    "Surveying & Geoinformatics Engineering",
    "Systems Engineering"
  ],
  facultyOfEnvironmentalSciences: [
    "Architecture",
    "Building",
    "Estate Management",
    "Quantity Surveying",
    "Urban & Regional Planning"
  ],
  facultyOfLaw: [
    "Law"
  ],
  facultyOfManagementSciences: [
    "Accounting",
    "Accounting Taxation",
    "Actuarial Science",
    "Insurance",
    "Business Administration",
    "Banking & Finance",
    "Employment Relations and Human Resource Management",
    "Procurement Management"
  ],
  facultyOfPharmacy: [
    "Pharmacy",
    "Doctor of Pharmacy"
  ],
  facultyOfScience: [
    "Biochemistry",
    "Biostatistics",
    "Botany",
    "Cell Biology & Genetics",
    "Chemistry",
    "Computer Science",
    "Data Science",
    "Environmental Standards",
    "Fisheries and Aquaculture",
    "Geology",
    "Geophysics",
    "Industrial Mathematics",
    "Marine Biology",
    "Mathematics",
    "Microbiology",
    "Physics",
    "Statistics",
    "Zoology"
  ],
  facultyOfSocialSciences: [
    "Economics",
    "Economics and Development Studies",
    "Geography",
    "Meteorology and Climate Science",
    "Mass Communication",
    "Library and Information Science",
    "Political Science",
    "Psychology",
    "Public Administration",
    "Social Standards",
    "Social Work",
    "Sociology"
  ],
  facultyOfLifeScience : [
    "marine science"
  ]
};

function optionsFor(id: string){
  return InputArray.find((input) => input.id === id)?.dropdown  ?? [''] 
 
}

export const COLLEGE_OPTIONS = optionsFor("college"); // ["UNILAG"]
export const FACULTY_OPTIONS = optionsFor("faculty");


export const SESSION_OPTIONS = [
  "2024/2025",
  "2025/2026",
  "2026/2027",
  "2027/2028",
  "2028/2029",
];
export const LEVEL = [
  "100",
  "200",
  "300",
  "400",
  "500",
]

const FACULTY_KEY: Record<string, keyof typeof facultyDepartments> = {
  Arts: "facultyOfArts",
  Education: "facultyOfEducation",
  "Life Science": "facultyOfLifeScience",
  "Basic Medical Sciences": "facultyOfBasicMedicalSciences",
  "Dental Sciences": "facultyOfDentalSciences",
  Engineering: "facultyOfEngineering",
  "Clinical Sciences": "facultyOfClinicalSciences",
  "Management Sciences": "facultyOfManagementSciences",
  "Communication Studies": "facultyOfCommunicationStudies",
  "Environmental Sciences": "facultyOfEnvironmentalSciences",
  Law: "facultyOfLaw",
  Pharmacy : "facultyOfPharmacy",
  Sciences: "facultyOfScience",
  "Social Sciences": "facultyOfSocialSciences",
};

export function getDepartmentOptions(faculty: string): string[] {
  const key = FACULTY_KEY[faculty];
  return key ? [...facultyDepartments[key]] : [];
}

// Keeps an existing saved value selectable even if it isn't in the list.
export function withCurrent(options: string[], current: string): string[] {
  return current && !options.includes(current) ? [current, ...options] : options;
}