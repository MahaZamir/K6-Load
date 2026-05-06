import { REF_IDS } from "../config/env.js";
import { isoNow, randInt, randomLetters, uuidv4 } from "../lib/utils.js";

export function buildEnrollmentPayload() {
  const studentId = uuidv4();
  const enrolmentId = uuidv4();
  const now = isoNow();
  const grNumber = randInt(1000, 99999);

  const payload = {
    Address: "",
    BFormPic: "",
    CreatedBy: REF_IDS.createdBy,
    CreatedOn: now,
    DateOfBirth: "2015-06-01",
    DisabilityLkpId: 41,
    FatherName: `Testfather${randomLetters(4)}`,
    FathersCnic: "80508-3453089-5",
    GenderLkpID: 34,
    GuardianCnicPic: "pic",
    GuardianContact: "",
    GuardianName: "",
    GuardiansCnic: "",
    IsOrphan: false,
    LastModifiedBy: REF_IDS.createdBy,
    LastModifiedOn: now,
    MotherName: "Test Mother",
    MothersCnic: "",
    Name: `Mahastudent${randomLetters(5)}`,
    NationalityLkpID: 36,
    OtherReligion: "",
    ParentsContact: "",
    ReligionLkpID: 37,
    StudentBFormNumber: "",
    StudentEmail: "",
    StudentEnrollments: [
      {
        AdmissionFormPic: "pic",
        ClassID: REF_IDS.classId,
        ClassName: "Class-1",
        CreatedBy: REF_IDS.createdBy,
        CreatedOn: now,
        DateOfAdmission: "2026-01-01",
        EnrollmentStart: "2026-01-01",
        EnrollmentStatusLkpID: 109,
        FeeInRs: 1000.0,
        GRNumber: grNumber,
        HouseholdIncome: 50000.0,
        Id: enrolmentId,
        IsEligibleForZakat: false,
        LastModifiedBy: REF_IDS.createdBy,
        LastModifiedOn: now,
        MissionFee: 1400,
        NumberOfSchoolGoingChildren: 2,
        OtherReasonOfLeavingSchool: "",
        ReasonOfLeavingPreviousSchoolLkpID: 43,
        RemarksOnFee: "Load Test",
        SchoolID: REF_IDS.schoolId,
        SchoolName: "Frederick Supporters Campus",
        SessionID: REF_IDS.sessionId,
        StudentID: studentId,
      },
    ],
    StudentId: studentId,
    StudentPic: "pic",
  };

  return {
    studentId,
    enrolmentId,
    body: JSON.stringify(payload),
  };
}
