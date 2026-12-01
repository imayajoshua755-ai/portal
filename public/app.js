
const authSection = document.getElementById("authSection");
const portal = document.getElementById("portal");
const sidebar = document.getElementById("sidebar");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");

let currentStudent = null;

const money = value =>
  "Ksh. " + Number(value || 0).toLocaleString("en-KE");

async function api(url, data, method = "POST") {
  const response = await fetch(url, {
    method,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...(data ? { body: JSON.stringify(data) } : {})
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong");
  }

  return result;
}

function setMessage(text) {
  message.textContent = text;
}

// LOGIN / REGISTER SWITCH

function setAuthMode(registering) {
  loginForm.classList.toggle("hidden", registering);
  registerForm.classList.toggle("hidden", !registering);

  document.querySelector(".login-card h2").textContent =
    registering ? "Student Registration" : "Student Login";

  document.getElementById("switchText").innerHTML =
    registering
      ? 'Already registered? <a href="#" id="switchLink">Login here</a>'
      : 'New student? <a href="#" id="switchLink">Create Account</a>';

  document.getElementById("switchLink").onclick = event => {
    event.preventDefault();
    setAuthMode(!registering);
  };

  setMessage("");
}

setAuthMode(false);


// STUDENT DETAILS

function displayStudent(student) {
  currentStudent = student;

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value || "Not provided";
  };

  const fullName = student.fullName || student.name || "Student";

  setText("sidebarName", fullName.toUpperCase());
  setText("profileName", fullName.toUpperCase());
  setText("fullName", fullName);
  setText("studentEmail", student.email);
  setText("admissionNo", student.admissionNo);
  setText("idNumber", student.idNumber);
  setText("gender", student.gender);
  setText("dob", student.dateOfBirth);
  setText("phone", student.phone);
  setText("postalAddress", student.postalAddress);
  setText("universityEmail", student.universityEmail);
  setText("programme", student.programme);
  setText("studentStage", student.stage || "Not provided");

  const photo = document.getElementById("studentPhoto");
  if (student.photoUrl) photo.src = student.photoUrl;

  const billed = Number(student.totalBilled || 0);
  const paid = Number(student.totalPaid || 0);

  setText("totalBilled", money(billed));
  setText("totalPaid", money(paid));
  setText("feeBalance", money(billed - paid));

  authSection.classList.add("hidden");
  portal.classList.remove("hidden");

  openPage("dashboard");
}


// LOGIN

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  try {
    setMessage("Logging in...");

    const result = await api("/api/login", {
      email: document.getElementById("loginEmail").value,
      password: document.getElementById("loginPassword").value
    });

    loginForm.reset();
    displayStudent(result.student);

  } catch (error) {
    setMessage(error.message);
  }
});


// REGISTRATION

registerForm.addEventListener("submit", async event => {
  event.preventDefault();

  try {
    setMessage("Creating account...");

    const result = await api("/api/register", {
      name: document.getElementById("name").value,
      email: document.getElementById("regEmail").value,
      password: document.getElementById("regPassword").value
    });

    registerForm.reset();
    displayStudent(result.student);

  } catch (error) {
    setMessage(error.message);
  }
});


// ALL PORTAL PAGES

const pages = {

  dashboard: {
    title: "Dashboard",
    html: () => `
      <div class="summary-cards">
        <div class="summary-card billed">
          <div class="summary-icon">◇</div>
          <div><small>TOTAL BILLED:</small>
          <h3>${money(currentStudent.totalBilled)}</h3>
          <a href="#" data-page="fees">View Details ➜</a></div>
        </div>
        <div class="summary-card paid">
          <div class="summary-icon">♡</div>
          <div><small>TOTAL PAID:</small>
          <h3>${money(currentStudent.totalPaid)}</h3>
          <a href="#" data-page="payments">View Details ➜</a></div>
        </div>
        <div class="summary-card balance">
          <div class="summary-icon">▱</div>
          <div><small>BALANCE:</small>
          <h3>${money(Number(currentStudent.totalBilled || 0) -
            Number(currentStudent.totalPaid || 0))}</h3>
          <a href="#" data-page="fees">View Details ➜</a></div>
        </div>
      </div>

      <section class="content-panel profile-panel">
        <h3>User Profile</h3>
        <div class="profile-center">
          <img src="${safePhoto(currentStudent.photoUrl)}" alt="Student">
          <h3>${escapeHTML(currentStudent.fullName || currentStudent.name || "Student")}</h3>
        </div>
        <p><strong>▣ Programme</strong></p>
        <p>${escapeHTML(currentStudent.programme || "Programme not provided")}</p>
        <hr>
        <div class="stage">
          <span>My Stage</span>
          <strong>${escapeHTML(currentStudent.stage || "Not provided")}</strong>
        </div>
      </section>

      <section class="content-panel personal-panel">
        <div class="panel-heading">
          <h3>Personal Information</h3>
          <button data-page="profile">✎ Update Profile</button>
        </div>
        <table class="info-table">
          ${infoRow("Admission No:", currentStudent.admissionNo)}
          ${infoRow("ID / Passport:", currentStudent.idNumber)}
          ${infoRow("Full Name:", currentStudent.fullName || currentStudent.name)}
          ${infoRow("Gender:", currentStudent.gender)}
          ${infoRow("Date of Birth:", currentStudent.dateOfBirth)}
          ${infoRow("Phone Number:", currentStudent.phone)}
          ${infoRow("Email Address:", currentStudent.email)}
          ${infoRow("Postal Address:", currentStudent.postalAddress)}
          ${infoRow("University Email:", currentStudent.universityEmail)}
        </table>
      </section>`
  },

  fees: {
    title: "Fees Statement - PDF",
    html: () => `
      <section class="portal-panel">
        <h3>My Fees Statement</h3>
        <table class="portal-table">
          <tr><th>Description</th><th>Amount</th></tr>
          <tr><td>Total Billed</td><td>${money(currentStudent.totalBilled)}</td></tr>
          <tr><td>Total Paid</td><td>${money(currentStudent.totalPaid)}</td></tr>
          <tr><td>Outstanding Balance</td>
          <td>${money(Number(currentStudent.totalBilled || 0) -
            Number(currentStudent.totalPaid || 0))}</td></tr>
        </table>
        <p>These are account figures stored in this portal, not an official university fee statement.</p>
      </section>`
  },

  payments: {
    title: "Fee Payment",
    html: () => `
      <section class="portal-panel">
        <h3>Fee Payment</h3>
        <p>View payment information and payment history.</p>
        <p>Total Paid: <strong>${money(currentStudent.totalPaid)}</strong></p>
        <p>Use only verified university payment instructions when making payments.</p>
      </section>`
  },

  registerUnits: {
    title: "Register Units",
    html: () => `
      <section class="portal-panel">
        <h3>Academic Unit Registration</h3>
        <p>Programme: ${escapeHTML(currentStudent.programme || "Not provided")}</p>
        <p>Your registered units will appear here when academic records are connected.</p>
      </section>`
  },

  results: {
    title: "Provisional Result Slip",
    html: () => academicPlaceholder("Examination Results")
  },

  transcript: {
    title: "Provisional Transcript",
    html: () => academicPlaceholder("Academic Transcript")
  },

  graduation: {
    title: "Graduation Tracker",
    html: () => `
      <section class="portal-panel">
        <h3>Graduation Progress Tracker</h3>
        <p>Monitor your progress towards graduation.</p>
        <table class="portal-table">
          <tr><th>Graduation Requirement</th><th>Status</th></tr>
          <tr><td>Course Completion</td><td>Awaiting academic records</td></tr>
          <tr><td>Registered Units</td><td>Awaiting academic records</td></tr>
          <tr><td>Examination Results</td><td>Awaiting academic records</td></tr>
          <tr><td>Fee Clearance</td><td>Awaiting finance records</td></tr>
          <tr><td>Graduation Eligibility</td><td>Not yet assessed</td></tr>
        </table>
      </section>`
  },

  deferment: {
    title: "Deferment",
    html: () => requestForm("Deferment Application")
  },

  withdrawal: {
    title: "Withdrawal",
    html: () => requestForm("Withdrawal Application")
  },

  resit: {
    title: "Resit Exam Registration",
    html: () => requestForm("Resit Exam Registration")
  },

  specialExam: {
    title: "Special Exam Registration",
    html: () => requestForm("Special Exam Registration")
  },

  downloads: {
    title: "Downloads",
    html: () => `
      <section class="portal-panel">
        <h3>Student Downloads</h3>
        <p>Available documents will be listed here when uploaded by the portal administrator.</p>
      </section>`
  },

  clearance: {
    title: "Graduation Clearance",
    html: () => `
      <section class="portal-panel">
        <h3>Graduation Clearance</h3>
        <table class="portal-table">
          <tr><th>Department</th><th>Status</th></tr>
          <tr><td>Library</td><td>Awaiting verification</td></tr>
          <tr><td>Finance</td><td>Awaiting verification</td></tr>
          <tr><td>Department</td><td>Awaiting verification</td></tr>
          <tr><td>Accommodation</td><td>Awaiting verification</td></tr>
        </table>
      </section>`
  },

  transfer: {
    title: "Inter-School Transfer",
    html: () => `
      <section class="portal-panel">
        <h3>Inter-School Transfer Form</h3>
        <form id="transferForm" class="portal-form">

          <label>Current Programme:</label>
          <input value="${escapeHTML(currentStudent.programme || "")}" readonly>

          <label>New Programme:</label>
          <select name="newProgramme" required>
            <option value="">Select New Programme</option>
            <option>Bachelor of Arts</option>
            <option>Bachelor of Education</option>
            <option>Bachelor of Science</option>
            <option>Bachelor of Commerce</option>
            <option>Bachelor of Information Technology</option>
          </select>

          <label>Reason:</label>
          <textarea name="reason" rows="4" required></textarea>

          <h3>KCSE Results</h3>

          <label>KCSE Subject:</label>
          <input name="subject" placeholder="Enter subject">

          <label>Grade:</label>
          <select name="grade">
            <option value="">Select Grade</option>
            ${["A","A-","B+","B","B-","C+","C","C-","D+","D","D-","E"].map(g => `<option>${g}</option>`).join("")}
          </select>

          <label>KCSE Aggregate Points:</label>
          <input name="points" type="number" min="0" max="84">

          <label>Attach KCSE Result Slip:</label>
          <input name="resultSlip" type="file" accept=".pdf,.jpg,.jpeg,.png">

          <p id="transferMessage"></p>
          <button type="submit">Submit Application</button>
        </form>
      </section>`
  },

  profile: {
    title: "Update Profile",
    html: () => `
      <section class="portal-panel">
        <h3>Update Personal Information</h3>
        <form id="profileForm" class="portal-form">
          <label>Full Name</label>
          <input name="fullName" value="${escapeHTML(currentStudent.fullName || currentStudent.name || "")}" required>
          <label>Admission Number</label>
          <input value="${escapeHTML(currentStudent.admissionNo || "")}" readonly>
          <label>Phone Number</label>
          <input name="phone" value="${escapeHTML(currentStudent.phone || "")}">
          <label>Postal Address</label>
          <input name="postalAddress" value="${escapeHTML(currentStudent.postalAddress || "")}">
          <label>Programme</label>
          <input name="programme" value="${escapeHTML(currentStudent.programme || "")}">
          <button type="submit">Save Changes</button>
          <p id="profileMessage"></p>
        </form>
      </section>`
  },

  password: {
    title: "Change Password",
    html: () => `
      <section class="portal-panel">
        <h3>Change Password</h3>
        <form id="passwordForm" class="portal-form">
          <label>Current Password</label>
          <input name="currentPassword" type="password" required>
          <label>New Password</label>
          <input name="newPassword" type="password" minlength="8" required>
          <button type="submit">Change Password</button>
          <p id="passwordMessage"></p>
        </form>
      </section>`
  },

  evaluation: {
    title: "Lecturers Evaluation",
    html: () => academicPlaceholder("Lecturers Evaluation")
  },

  election: {
    title: "MSU Election",
    html: () => academicPlaceholder("MSU Election Information")
  },

  notice: {
    title: "Notice Board",
    html: () => academicPlaceholder("University Notices")
  },

  facebook: {
    title: "MSU Official Facebook Page",
    html: () => `
      <section class="portal-panel">
        <h3>MSU Official Facebook Page</h3>
        <p>Visit the official Maseno University social media page.</p>
        <a href="https://www.facebook.com/" target="_blank" rel="noopener">Open Facebook</a>
      </section>`
  }
};


// HELPERS

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function safePhoto(url) {
  return url && /^https:\/\//i.test(url)
    ? escapeHTML(url)
    : "https://placehold.co/160x160/ffc94d/333?text=STUDENT";
}

function infoRow(label, value) {
  return `<tr><td>${escapeHTML(label)}</td><td>${escapeHTML(value || "Not provided")}</td></tr>`;
}

function academicPlaceholder(title) {
  return `<section class="portal-panel">
    <h3>${escapeHTML(title)}</h3>
    <p>This section will display your records once the relevant university data has been connected.</p>
  </section>`;
}

function requestForm(title) {
  return `<section class="portal-panel">
    <h3>${escapeHTML(title)}</h3>
    <form class="portal-form" id="generalRequestForm">
      <label>Reason for Request</label>
      <textarea name="reason" rows="5" required></textarea>
      <button type="submit">Submit Request</button>
      <p id="requestMessage"></p>
    </form>
  </section>`;
}


// OPEN PAGES

function openPage(page) {
  const selected = pages[page];
  if (!selected) return;

  document.getElementById("pageTitle").textContent = selected.title;

  document.getElementById("breadcrumbPage").textContent =
    " > " + selected.title;

  document.getElementById("pageContent").innerHTML = selected.html();

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle("active", item.dataset.page === page);
  });

  if (window.innerWidth <= 768) {
    sidebar.classList.remove("show");
  }
}


// NAVIGATION AND EXPANDABLE MENUS

document.addEventListener("click", event => {
  const menu = event.target.closest("[data-menu]");

  if (menu) {
    const target = document.getElementById(menu.dataset.menu);
    target.classList.toggle("open");
    return;
  }

  const pageButton = event.target.closest("[data-page]");

  if (pageButton) {
    event.preventDefault();
    openPage(pageButton.dataset.page);
  }
});

document.getElementById("menuToggle").addEventListener("click", () => {
  sidebar.classList.toggle("show");
});


// TRANSFER FORM

document.addEventListener("submit", async event => {
  if (event.target.id === "transferForm") {
    event.preventDefault();

    const form = event.target;
    const message = document.getElementById("transferMessage");
    const file = form.elements.resultSlip.files[0];

    if (file && file.size > 5 * 1024 * 1024) {
      message.textContent = "File must not exceed 5 MB.";
      return;
    }

    // File upload needs a matching backend endpoint.
    message.textContent =
      "The form is ready. Connect a secure transfer application endpoint to submit and save applications.";
  }

  if (event.target.id === "profileForm") {
    event.preventDefault();

    const form = event.target;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const result = await api("/api/profile", data);
      currentStudent = result.student;
      displayStudent(currentStudent);
    } catch (error) {
      document.getElementById("profileMessage").textContent = error.message;
    }
  }

  if (event.target.id === "passwordForm") {
    event.preventDefault();

    const form = event.target;

    try {
      const result = await api("/api/change-password", {
        currentPassword: form.elements.currentPassword.value,
        newPassword: form.elements.newPassword.value
      });

      document.getElementById("passwordMessage").textContent =
        result.message || "Password changed successfully.";

      form.reset();
    } catch (error) {
      document.getElementById("passwordMessage").textContent = error.message;
    }
  }

  if (event.target.id === "generalRequestForm") {
    event.preventDefault();

    document.getElementById("requestMessage").textContent =
      "Connect a student requests endpoint to save this application.";
  }
});


// LOGOUT

document.getElementById("logoutButton").addEventListener("click", async () => {
  try {
    await api("/api/logout", {});
    currentStudent = null;
    portal.classList.add("hidden");
    authSection.classList.remove("hidden");
    loginForm.reset();
    registerForm.reset();
    setAuthMode(false);
  } catch (error) {
    alert(error.message);
  }
});


// CHECK EXISTING SESSION

async function checkLogin() {
  try {
    const result = await api("/api/me", null, "GET");
    if (result.student) displayStudent(result.student);
  } catch (error) {
    console.log("No active student session.");
  }
}

checkLogin();
