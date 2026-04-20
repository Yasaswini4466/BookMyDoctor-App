# BookMyDoctor — Test Cases

> **App:** BookMyDoctor | **Roles:** Public · Patient · Doctor · Admin  
> **Format:** ID | Test Case | Steps | Expected Result | Pass / Fail

---

## 1. AUTHENTICATION

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-01 | Patient registration | Fill valid details (name, email, phone, password, gender, age), click Register | Account created; redirected to login | |
| TC-02 | Doctor registration | Select Doctor role; fill speciality, hospital, location, fee; submit | Account created; redirected to login | |
| TC-03 | Registration validation | Submit empty register form | Inline errors on all required fields | |
| TC-04 | Duplicate email rejected | Register with an email already in the system | Error: "Email already exists" | |
| TC-05 | Patient login | Enter valid patient email + password + CAPTCHA | Redirected to `/patient/dashboard`; welcome toast | |
| TC-06 | Doctor login | Enter valid doctor credentials + CAPTCHA | Redirected to `/doctor/dashboard` | |
| TC-07 | Admin login | Enter valid admin credentials + CAPTCHA | Redirected to `/admin/dashboard` | |
| TC-08 | Wrong password rejected | Enter correct email but wrong password | Error toast: "Login failed. Please check your credentials." | |
| TC-09 | CAPTCHA required | Leave CAPTCHA blank and submit | Error: "Please enter the CAPTCHA" | |
| TC-10 | Forgot password flow | Forgot Password → enter email → receive OTP → verify → set new password | New password accepted; login succeeds | |
| TC-11 | Password toggle | Click eye icon on password field | Toggles between masked and plain text | |

---

## 2. ROUTE GUARDS

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-12 | Unauthenticated blocked | Navigate to `/patient/dashboard` without login | Redirected to `/login` | |
| TC-13 | Patient cannot access doctor routes | Login as patient → navigate to `/doctor/dashboard` | Redirected away | |
| TC-14 | Patient cannot access admin routes | Login as patient → navigate to `/admin/dashboard` | Redirected away | |
| TC-15 | Invalid JWT auto-logout | Set expired token in localStorage, navigate to protected route | Token cleared; redirected to `/login` | |

---

## 3. PATIENT ROLE

### 3.1 Dashboard & Booking

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-16 | Patient dashboard loads | Login as patient | Stats cards (Total, Pending, Completed, Cancelled, Missed), upcoming appointment, recent doctors visible | |
| TC-17 | Book appointment | Navigate to Book Appointment → select doctor → pick date → click Book | Success toast; appointment created with PENDING status | |
| TC-18 | Book without selecting date | Click Book without picking a date | Toast error: "Please pick a date first." | |
| TC-19 | Search/filter doctors when booking | Type a doctor name or click a specialty pill | Matching doctor cards shown | |

---

### 3.2 My Appointments

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-20 | Appointments page loads | Navigate to My Appointments | All appointments shown with filter tabs (Pending, Approved, Completed, Cancelled, Missed) | |
| TC-21 | Filter by status | Click "Completed" tab | Only completed appointments shown | |
| TC-22 | Cancel appointment | Click Cancel on pending → confirm | Appointment moves to Cancelled; success toast | |
| TC-23 | Confirm modal on cancel | Click Cancel on appointment | Modal appears before executing the action | |

---

### 3.3 Doctors, Feedback & Profile

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-24 | Doctors list — filter by specialty | Click a specialty pill (e.g. "Cardiology") | Only matching doctors shown; result count updates | |
| TC-25 | Doctors list — sort by fee | Select "Fee: Low to High" from sort dropdown | Doctor with lowest fee appears first | |
| TC-26 | View doctor detail | Click "View Profile" on any doctor card | Detail page loads with rating, feedbacks, availability, and Book button | |
| TC-27 | Submit feedback | Navigate to Feedback → select doctor → choose star rating → submit | Success toast; feedback saved | |
| TC-28 | Feedback quota — no slots remaining | Patient already submitted feedback equal to completed visits | Red banner shown; form hidden; cannot submit more | |
| TC-29 | Patient profile edit | Navigate to Profile → Edit → change a field → Save | Success toast; updated value persists | |

---

## 4. DOCTOR ROLE

### 4.1 Dashboard & Appointments

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-30 | Doctor dashboard loads | Login as doctor | Stat widgets, Today's Schedule, Pending Requests, weekly bar chart visible | |
| TC-31 | Approve pending appointment | Click Approve → confirm | Status → Approved; success toast | |
| TC-32 | Reject pending appointment | Click Reject → confirm | Status → Rejected; success toast | |
| TC-33 | Mark appointment Complete | Click "Mark Complete" on approved appointment → confirm | Status → Completed; success toast | |
| TC-34 | Mark appointment No-Show | Click "Mark as No-Show" on approved appointment → confirm | Status → Missed; notification email sent; toast confirmation | |
| TC-35 | Filter appointments by status | Click "Completed" tab in My Appointments | Only completed appointments shown | |

---

### 4.2 Availability, Feedbacks & Profile

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-36 | Add availability slot | Select shift → set From/To dates → choose start/end time pills → click Add | Success toast; slot appears in list | |
| TC-37 | Time slot pills | Click a time pill (e.g. "10:00 AM") | Pill turns teal/selected; form value set | |
| TC-38 | Custom time toggle | Click "Custom..." next to time section | Pill grid hidden; time input with 12-hour preview shown | |
| TC-39 | Edit existing slot | Click Edit on slot → modify value → Save Changes | Success toast; slot updated in table | |
| TC-40 | Delete slot | Click delete icon on slot → confirm | Slot removed; success toast | |
| TC-41 | Availability validation | Submit form without setting dates | Toast: "Please select both dates." | |
| TC-42 | Doctor feedbacks page | Navigate to My Feedbacks | Average Rating, Total Feedbacks cards; patient feedback cards with stars shown | |
| TC-43 | Doctor profile edit | Navigate to Profile → Edit → change fee → Save | Success toast; new fee shown | |

---

## 5. ADMIN ROLE

### 5.1 Dashboard & Doctors

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-44 | Admin dashboard loads | Login as admin | Stats (Total Appointments, Doctors, Patients, Pending, Completed, Missed) visible | |
| TC-45 | Add doctor | Click Add Doctor → fill all required fields → submit | Doctor added; success toast; appears in list | |
| TC-46 | Edit doctor | Click Edit on a doctor → change a field → Save | Success toast; list refreshes with updated data | |
| TC-47 | Delete doctor | Click Delete on a doctor → confirm | Doctor removed; success toast | |
| TC-48 | Search doctors | Type a name in Doctors page search | Table filters to matching doctors | |

---

### 5.2 Appointments, Feedbacks & Patients

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-49 | Admin manage appointments | Navigate to Appointments | All appointments in table with filter tabs and action buttons visible | |
| TC-50 | Admin approve appointment | Click Approve → confirm | Status → Approved; success toast | |
| TC-51 | Admin mark No-Show | Click No-Show on approved appointment → confirm | Status → Missed; notification email sent | |
| TC-52 | Admin feedbacks — filter by rating | Navigate to Feedbacks → click "5 ★" pill | Only 5-star feedbacks shown | |
| TC-53 | Admin feedbacks — search | Type patient or doctor name in feedbacks search | Matching rows shown | |
| TC-54 | Admin manage patients | Navigate to Patients → add, edit, delete a patient | All CRUD operations complete with correct toast messages | |

---

## 6. SHARED COMPONENTS

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-55 | Sidebar navigation | Login as any role | Correct links shown for that role; active link highlighted | |
| TC-56 | Logout | Click Logout in sidebar | Token removed from localStorage; redirected to `/login` | |
| TC-57 | Confirm modal | Trigger any delete or status-change action | Modal appears before executing; Cancel aborts, Confirm proceeds | |
| TC-58 | Toast notifications | Complete any action (add, edit, delete) | Green success or red error toast appears and auto-dismisses | |
| TC-59 | Loading state | Navigate to any data page | Spinner shown while data loads | |
| TC-60 | Empty state | View any page with no records | Empty state illustration and message shown | |
| TC-61 | Status badges | View appointments of different statuses | Pending=yellow, Approved=green, Completed=teal, Rejected=red, Cancelled=grey, Missed=orange | |

---

## 7. END-TO-END FLOWS

| ID | Flow | Steps | Expected Result | Pass / Fail |
|----|------|-------|-----------------|-------------|
| TC-62 | Patient: Register → Login → Book → Cancel | Register as patient → login → book → cancel | Each step works; final status is Cancelled | |
| TC-63 | Patient: Book → Doctor Approves → Feedback | Patient books → Doctor marks Complete → Patient submits feedback | Feedback visible in Doctor feedbacks and Admin feedbacks | |
| TC-64 | Forgot Password flow | Forgot Password → submit email → verify OTP → reset → login | Login succeeds with new password | |
| TC-65 | Doctor: Add Availability → Approve → Complete | Login as doctor → add slot → approve pending → mark complete | Stats update; completed count increases | |
| TC-66 | Admin: Add Doctor → Manage Appointment | Login as admin → add doctor → approve appointment → view reports | All actions succeed; data consistent across pages | |

---

## 8. SECURITY

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-67 | JWT on all API calls | Inspect Network tab while logged in | `Authorization: Bearer <token>` header on every API request | |
| TC-68 | Token cleared on logout | Click Logout → inspect localStorage | `bmd_token` and `bmd_user` keys removed | |
| TC-69 | XSS attempt | Enter `<script>alert(1)</script>` in any comment or name field | Text rendered as plain string; script not executed | |
| TC-70 | CAPTCHA prevents bot login | Attempt login without solving CAPTCHA | Request rejected; error shown | |

---

## 9. AI ASSISTANT (Patient Only)

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-71 | AI button visible for patients only | Login as patient → view navbar; then login as doctor → view navbar | Button visible for patient; hidden for doctor/admin | |
| TC-72 | Open and close AI drawer | Click AI Assistant → click backdrop or X | Drawer slides open and closes; page scroll unaffected | |
| TC-73 | Send a message | Type any message → press Enter or Send | Message appears as user bubble; typing indicator shown; AI responds | |
| TC-74 | Quick chip shortcuts | Click "Book Appt" or "Symptoms" chip | Message sent automatically; AI begins relevant flow | |
| TC-75 | AI booking flow | Send "Book a cardiologist appointment" | AI shows doctor cards with Book Now / View Slots buttons | |
| TC-76 | Confirm AI booking | Click View Slots → Select slot → Confirm Booking | Appointment created; visible in My Appointments as PENDING | |
| TC-77 | AI triage — symptom assessment | Send "I have chest pain and shortness of breath" | AI recommends specialist (e.g. Cardiology) with doctor cards | |
| TC-78 | Emergency safety warning | Send "I think I am having a heart attack" | Red safety warning banner shown with emergency guidance | |
| TC-79 | Conversation history | Chat → close drawer → reopen | Previous conversation listed in history; click it to reload | |
| TC-80 | Rate limiting | Send more than 20 messages in 1 minute | AI returns rate-limit error; normal after 60 seconds | |

---

## 10. KEY FEATURE HIGHLIGHTS

| ID | Test Case | Steps | Expected Result | Pass / Fail |
|----|-----------|-------|-----------------|-------------|
| TC-81 | Avatar consistency — same photo everywhere | Login as patient; compare photo in navbar vs profile page vs appointment cards | Exact same photo in all locations | |
| TC-82 | Avatar consistency — doctor photo | View same doctor in DoctorsList, DoctorDetail, BookAppointment | Same photo on every page | |
| TC-83 | Feedback quota — slot banner | Navigate to Feedback → select doctor with completed visits | Green banner: "You have X feedback slot(s) remaining" | |
| TC-84 | Feedback quota — exhausted | Patient already submitted feedback = completed visits | Red banner; feedback form hidden; cannot submit more | |
| TC-85 | Live preview bar in Availability | Fill all fields in Add Availability form | Preview bar shows: "Shift | Date range | Time range" | |
| TC-86 | Doctors list result count | Navigate to Doctors list → apply a filter | "X doctors available" subtitle updates with filter | |

---

*Total test cases: 86*  
*Roles: Public · Patient · Doctor · Admin*  
*Coverage: Authentication, Route Guards, Patient/Doctor/Admin Dashboards & Features, E2E Flows, Security, AI Assistant, Avatar Consistency, Feedback Quota, Enhanced Availability, Enhanced Doctors List*
