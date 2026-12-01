
// MASENO UNIVERSITY STUDENT PORTAL

const authSection = document.getElementById("authSection");
const portal = document.getElementById("portal");
const sidebar = document.getElementById("sidebar");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const message = document.getElementById("message");
const formTitle = document.querySelector(".login-card h2");
const switchText = document.getElementById("switchText");

const pageTitle = document.getElementById("pageTitle");
const pageDescription = document.getElementById("pageDescription");
const pageContent = document.getElementById("pageContent");


// LOGIN AND REGISTRATION SWITCH

function setAuthMode(registering) {

  loginForm.classList.toggle("hidden", registering);
  registerForm.classList.toggle("hidden", !registering);

  formTitle.textContent = registering
    ? "Student Registration"
    : "Student Login";

  switchText.innerHTML = registering
    ? 'Already registered? <a href="#" id="switchLink">Login here</a>'
    : 'New student? <a href="#" id="switchLink">Create Account</a>';

  document.getElementById("switchLink")
    .addEventListener("click", function(event) {
      event.preventDefault();
      setAuthMode(!registering);
    });

  message.textContent = "";
}

setAuthMode(false);


// MESSAGE DISPLAY

function showMessage(text) {
  message.textContent = text;
}


// SERVER REQUEST

async function request(url, data) {

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "same-origin",
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Request failed");
  }

  return result;
}


// PORTAL PAGES

const pages = {

  dashboard: {
    title: "Dashboard",
    description: "Welcome to Maseno University Student Portal.",
    content: `
      <div class="portal-panel">
        <h3>Student Information</h3>
        <p><strong>Student Name:</strong> <span id="portalStudentName"></span></p>
        <p><strong>Email Address:</strong> <span id="portalStudentEmail"></span></p>
        <p><strong>Account Status:</strong> Active</p>
      </div>

      <div class="portal-panel">
        <h3>Main Student Services</h3>
        <p>Select a service from the navigation menu on the left.</p>
        <ul>
          <li>Financials</li>
          <li>Academics</li>
          <li>Student Requests</li>
          <li>Special Exams</li>
          <li>Downloads</li>
          <li>Students Clearance</li>
          <li>Inter-School Transfer</li>
        </ul>
      </div>
    `
  },

  fees: {
    title: "My Fees Statement",
    description: "View your student financial information.",
    content: `
      <div class="portal-panel">
        <h3>My Fees Statement</h3>
        <p>Student fee information and financial statements.</p>
        <table class="portal-table">
          <tr><th>Description</th><th>Amount</th></tr>
          <tr><td>Fee Charged</td><td>Not yet available</td></tr>
          <tr><td>Amount Paid</td><td>Not yet available</td></tr>
          <tr><td>Outstanding Balance</td><td>Not yet available</td></tr>
        </table>
        <p>Your actual financial records will appear when connected to the university finance records.</p>
      </div>
    `
  },

  payments: {
    title: "Fee Payment History",
    description: "View your fee payment records.",
    content: `
      <div class="portal-panel">
        <h3>Payment History</h3>
        <p>Your previous fee payments will be displayed here.</p>
        <p>No payment records are currently connected.</p>
      </div>
    `
  },

  balance: {
    title: "Fee Balance",
    description: "Check your outstanding student fees.",
    content: `
      <div class="portal-panel">
        <h3>Outstanding Fee Balance</h3>
        <p>Your fee balance will appear here after connecting the finance database.</p>
      </div>
    `
  },

  registerUnits: {
    title: "Register Units",
    description: "Student academic unit registration.",
    content: `
      <div class="portal-panel">
        <h3>Unit Registration</h3>
        <p>View and manage your registered academic units.</p>
        <table class="portal-table">
          <tr><th>Unit Code</th><th>Unit Name</th><th>Status</th></tr>
          <tr><td>---</td><td>No units loaded</td><td>Pending</td></tr>
        </table>
        <p>Your registered units will appear here once academic records are connected.</p>
      </div>
    `
  },

  results: {
    title: "Provisional Result Slip",
    description: "View your examination results.",
    content: `
      <div class="portal-panel">
        <h3>Provisional Examination Results</h3>
        <p>Your examination results will be displayed here.</p>
        <p>No examination records have been connected yet.</p>
      </div>
    `
  },

  transcript: {
    title: "Provisional Transcript",
    description: "View your academic transcript.",
    content: `
      <div class="portal-panel">
        <h3>Academic Transcript</h3>
        <p>Your academic units, grades and academic performance will appear here.</p>
        <p>Transcript records are not yet connected.</p>
      </div>
    `
  },

  graduation: {
    title: "Graduation Tracker",
    description: "Monitor your academic progress towards graduation.",
    content: `
      <div class="portal-panel">
        <h3>Graduation Progress</h3>
        <p>Track your progress towards completing your degree programme.</p>
        <table class="portal-table">
          <tr><th>Requirement</th><th>Status</th></tr>
          <tr><td>Course Completion</td><td>Awaiting records</td></tr>
          <tr><td>Academic Requirements</td><td>Awaiting records</td></tr>
          <tr><td>Outstanding Units</td><td>Awaiting records</td></tr>
          <tr><td>Graduation Eligibility</td><td>Not yet assessed</td></tr>
          <tr><td>Graduation Application</td><td>Not yet assessed</td></tr>
        </table>
        <p>Actual graduation eligibility requires verified academic records.</p>
      </div>
    `
  },

  requests: {
    title: "Student Requests",
    description: "Student academic and administrative requests.",
    content: `
      <div class="portal-panel">
        <h3>Student Requests</h3>
        <ul>
          <li>Academic requests</li>
          <li>Administrative requests</li>
          <li>Student letters</li>
          <li>Request status</li>
        </ul>
        <p>Request submission will be enabled when connected to a student request system.</p>
      </div>
    `
  },

  exams: {
    title: "Special Exams",
    description: "Special examination information.",
    content: `
      <div class="portal-panel">
        <h3>Special Examinations</h3>
        <p>View special examination information and application status.</p>
        <p>No special examination records are connected.</p>
      </div>
    `
  },

  downloads: {
    title: "Downloads",
    description: "Student academic documents.",
    content: `
      <div class="portal-panel">
        <h3>Student Downloads</h3>
        <ul>
          <li>Academic documents</li>
          <li>Fee statements</li>
          <li>Examination documents</li>
          <li>University notices</li>
        </ul>
        <p>Documents will be available when uploaded by the portal administrator.</p>
      </div>
    `
  },

  clearance: {
    title: "Students Clearance",
    description: "Student clearance information.",
    content: `
      <div class="portal-panel">
        <h3>Student Clearance</h3>
        <p>View your clearance requirements and status.</p>
        <ul>
          <li>Library clearance</li>
          <li>Finance clearance</li>
          <li>Department clearance</li>
          <li>Accommodation clearance</li>
        </ul>
        <p>Clearance status is awaiting verified records.</p>
      </div>
    `
  },

  transfer: {
    title: "Inter-School Transfer",
    description: "Student inter-school transfer information.",
    content: `
      <div class="portal-panel">
        <h3>Inter-School Transfer</h3>
        <p>View transfer information and application status.</p>
        <ul>
          <li>Transfer application</li>
          <li>Transfer requirements</li>
          <li>Application status</li>
        </ul>
        <p>Transfer applications are not yet connected.</p>
      </div>
    `
  }

};


// DISPLAY A PAGE

function openPage(page) {

  const selectedPage = pages[page];

  if (!selectedPage) return;

  pageTitle.textContent = selectedPage.title;
  pageDescription.textContent = selectedPage.description;
  pageContent.innerHTML = selectedPage.content;

  document.getElementById("breadcrumbPage").textContent =
    " > " + selectedPage.title;

  // Highlight selected navigation item

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle("active", item.dataset.page === page);
  });

  // Add student information safely

  if (page === "dashboard" && currentStudent) {

    document.getElementById("portalStudentName").textContent =
      currentStudent.name;

    document.getElementById("portalStudentEmail").textContent =
      currentStudent.email;

  }

  // Close sidebar on mobile

  if (window.innerWidth <= 768) {
    sidebar.classList.remove("show");
  }

}


// CURRENT STUDENT

let currentStudent = null;


// SHOW PORTAL

function showPortal(student) {

  currentStudent = student;

  authSection.classList.add("hidden");
  portal.classList.remove("hidden");

  document.getElementById("sidebarName").textContent =
    student.name;

  document.getElementById("welcomeName").textContent =
    "Welcome, " + student.name;

  // Open dashboard first

  openPage("dashboard");

}


// SIDEBAR PAGE NAVIGATION

document.querySelectorAll("[data-page]").forEach(button => {

  button.addEventListener("click", function() {

    openPage(this.dataset.page);

  });

});


// EXPAND AND COLLAPSE MENUS

document.querySelectorAll("[data-menu]").forEach(button => {

  button.addEventListener("click", function() {

    const menuId = this.dataset.menu;

    const menu = document.getElementById(menuId);

    menu.classList.toggle("open");

  });

});


// MOBILE MENU

document.getElementById("menuToggle")
  .addEventListener("click", function() {

    sidebar.classList.toggle("show");

  });


// STUDENT LOGIN

loginForm.addEventListener("submit", async function(event) {

  event.preventDefault();

  try {

    showMessage("Logging in...");

    const result = await request("/api/login", {

      email: document.getElementById("loginEmail").value,

      password: document.getElementById("loginPassword").value

    });

    loginForm.reset();

    showPortal(result.student);

  } catch (error) {

    showMessage(error.message);

  }

});


// STUDENT REGISTRATION

registerForm.addEventListener("submit", async function(event) {

  event.preventDefault();

  try {

    showMessage("Creating your account...");

    const result = await request("/api/register", {

      name: document.getElementById("name").value,

      email: document.getElementById("regEmail").value,

      password: document.getElementById("regPassword").value

    });

    registerForm.reset();

    showPortal(result.student);

  } catch (error) {

    showMessage(error.message);

  }

});


// LOGOUT

document.getElementById("logoutButton")
  .addEventListener("click", async function() {

    try {

      await request("/api/logout", {});

      currentStudent = null;

      portal.classList.add("hidden");
      authSection.classList.remove("hidden");

      loginForm.reset();
      registerForm.reset();

      setAuthMode(false);

      sidebar.classList.remove("show");

    } catch (error) {

      alert(error.message);

    }

  });


// CHECK EXISTING LOGIN SESSION

async function checkLogin() {

  try {

    const response = await fetch("/api/me", {
      credentials: "same-origin"
    });

    if (response.ok) {

      const result = await response.json();

      showPortal(result.student);

    }

  } catch (error) {

    console.error("Unable to check login:", error);

  }

}


// START PORTAL

checkLogin();
