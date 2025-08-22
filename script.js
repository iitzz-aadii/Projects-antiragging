// DOM Elements
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-link");
const reportForm = document.getElementById("reportForm");
const contactForm = document.getElementById("contactForm");
const resourceModal = document.getElementById("resourceModal");
const modalContent = document.getElementById("modalContent");
const closeModal = document.querySelector(".close");
const successMessage = document.getElementById("successMessage");

// Mobile Navigation Toggle
hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("active");
  navMenu.classList.toggle("active");
});

// Close mobile menu when clicking on a link
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
  });
});

// Close mobile menu when clicking outside
document.addEventListener("click", (e) => {
  if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
  }
});

// Smooth Scrolling Function
function scrollToSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (section) {
    const offsetTop = section.offsetTop - 80; // Account for fixed navbar
    window.scrollTo({
      top: offsetTop,
      behavior: "smooth",
    });
  }
}

// Navbar Background Change on Scroll
window.addEventListener("scroll", () => {
  const navbar = document.querySelector(".navbar");
  if (window.scrollY > 100) {
    navbar.style.background = "rgba(102, 126, 234, 0.95)";
    navbar.style.backdropFilter = "blur(10px)";
  } else {
    navbar.style.background =
      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
    navbar.style.backdropFilter = "none";
  }
});

// Report Form Handling
if (reportForm) {
  reportForm.addEventListener("submit", function (e) {
    e.preventDefault();

    // Declare formData at the beginning
    const formData = new FormData(this);

    // Cache the anonymous checkbox state
    const isAnonymous = formData.get("anonymous") === "on";

    const reportData = {
      name: isAnonymous ? "Anonymous" : formData.get("name") || "Not provided",
      email: isAnonymous ? "Anonymous" : formData.get("email"),
      phone: formData.get("phone"),
      incidentType: formData.get("incidentType"),
      location: formData.get("location"),
      date: formData.get("date"),
      description: formData.get("description"),
      witnesses: formData.get("witnesses"),
      anonymous: isAnonymous,
      timestamp: new Date().toISOString(),
    };

    // Validate form data
    if (!validateReportForm(reportData)) {
      return;
    }

    // Show loading state
    const submitButton = this.querySelector(".btn-submit");
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    submitButton.disabled = true;

    // Submit report
    submitReport(reportData, submitButton, originalText);

    // Reset form and restore UI state
    this.reset();
    toggleAnonymousFields(); // Restore UI state after reset
  });
}

// Contact Form Handling
if (contactForm) {
  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    // Get form data
    const formData = new FormData(this);
    const contactData = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
      timestamp: new Date().toISOString(),
    };

    // Validate form data
    if (!validateContactForm(contactData)) {
      return;
    }

    // Show loading state
    const submitButton = this.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitButton.disabled = true;

    // Submit contact form
    submitContact(contactData, submitButton, originalText);

    // Reset form
    this.reset();
  });
}

// Form Validation Functions
function validateReportForm(data) {
  // If not anonymous, email is required and must be valid
  if (!data.anonymous) {
    if (!data.email || data.email === "Anonymous") {
      showError("Please enter your email address.");
      return false;
    }

    if (!isValidEmail(data.email)) {
      showError("Please enter a valid email address.");
      return false;
    }
  }

  // Other required fields
  if (!data.incidentType || !data.location || !data.date || !data.description) {
    showError("Please fill in all required fields.");
    return false;
  }

  if (data.phone && !isValidPhone(data.phone)) {
    showError("Please enter a valid phone number.");
    return false;
  }

  return true;
}

function validateContactForm(data) {
  if (!data.name || !data.email || !data.subject || !data.message) {
    showError("Please fill in all required fields.");
    return false;
  }

  if (!isValidEmail(data.email)) {
    showError("Please enter a valid email address.");
    return false;
  }

  return true;
}

// Utility Functions
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidPhone(phone) {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
}

function showError(message) {
  // Create error message element
  const errorDiv = document.createElement("div");
  errorDiv.className = "error-message";
  errorDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
  errorDiv.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #e74c3c;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(231,76,60,0.3);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 2000;
        animation: slideInRight 0.5s ease;
    `;

  document.body.appendChild(errorDiv);

  // Remove error message after 5 seconds
  setTimeout(() => {
    errorDiv.remove();
  }, 5000);
}

function showSuccessMessage(message) {
  successMessage.querySelector("span").textContent = message;
  successMessage.style.display = "flex";

  // Hide success message after 5 seconds
  setTimeout(() => {
    successMessage.style.display = "none";
  }, 5000);
}

// Form Submission Functions - CHOOSE ONE METHOD BELOW

// METHOD 1: EmailJS (Recommended for simple setup)
function submitReport(data, submitButton, originalText) {
  // First, store in localStorage as backup
  const reports = JSON.parse(
    localStorage.getItem("antiRaggingReports") || "[]"
  );
  reports.push(data);
  localStorage.setItem("antiRaggingReports", JSON.stringify(reports));

  // Send email using EmailJS (you need to set this up)
  if (typeof emailjs !== "undefined") {
    const templateParams = {
      from_name: data.anonymous ? "Anonymous" : data.name,
      from_email: data.anonymous ? "Anonymous" : data.email,
      phone: data.phone || "Not provided",
      incident_type: data.incidentType,
      location: data.location,
      date: data.date,
      description: data.description,
      witnesses: data.witnesses || "None",
      anonymous: data.anonymous ? "Yes" : "No",
      timestamp: new Date().toLocaleString(),
    };

    emailjs.send("service_369xl0u", "template_kakudmx", templateParams).then(
      function (response) {
        console.log("SUCCESS!", response.status, response.text);
        showSuccessMessage(
          "Report submitted successfully! We'll get back to you soon."
        );
      },
      function (error) {
        console.log("FAILED...", error);
        showError(
          "We couldn't send your report via email right now. It was saved locally. Please try again later."
        );
      }
    );
  } else {
    // Fallback if EmailJS is not set up
    console.log("Report submitted (local storage only):", data);
    showSuccessMessage(
      "Report submitted successfully! We'll get back to you soon."
    );
  }

  // Reset button
  submitButton.innerHTML = originalText;
  submitButton.disabled = false;
}

function submitContact(data, submitButton, originalText) {
  // Store in localStorage as backup
  const contacts = JSON.parse(
    localStorage.getItem("antiRaggingContacts") || "[]"
  );
  contacts.push(data);
  localStorage.setItem("antiRaggingContacts", JSON.stringify(contacts));

  // Send email using EmailJS
  if (typeof emailjs !== "undefined") {
    const templateParams = {
      from_name: data.name,
      from_email: data.email,
      subject: data.subject,
      message: data.message,
      timestamp: new Date().toLocaleString(),
    };

    emailjs.send("service_369xl0u", "template_kakudmx", templateParams).then(
      function (response) {
        console.log("SUCCESS!", response.status, response.text);
        showSuccessMessage(
          "Message sent successfully! We'll get back to you soon."
        );
      },
      function (error) {
        console.log("FAILED...", error);
        showError(
          "We couldn't send your message via email right now. Please try again later."
        );
      }
    );
  } else {
    // Fallback if EmailJS is not set up
    console.log("Contact form submitted (local storage only):", data);
    showSuccessMessage(
      "Message sent successfully! We'll get back to you soon."
    );
  }

  // Reset button
  submitButton.innerHTML = originalText;
  submitButton.disabled = false;
}

// METHOD 2: Google Forms (Alternative - No setup required)
function submitToGoogleForm(data) {
  // Create a Google Form and use this method
  const googleFormUrl = "YOUR_GOOGLE_FORM_URL";
  const formData = new FormData();

  // Map your form fields to Google Form field names
  formData.append("entry.123456789", data.name); // Replace with actual field IDs
  formData.append("entry.987654321", data.email);
  formData.append("entry.111111111", data.incidentType);
  formData.append("entry.222222222", data.location);
  formData.append("entry.333333333", data.date);
  formData.append("entry.444444444", data.description);

  fetch(googleFormUrl, {
    method: "POST",
    body: formData,
  })
    .then((response) => {
      if (response.ok) {
        showSuccessMessage("Report submitted successfully!");
      } else {
        showError("Failed to submit report. Please try again.");
      }
    })
    .catch((error) => {
      console.error("Error:", error);
      showError("Failed to submit report. Please try again.");
    });
}

// METHOD 3: Database (Advanced - Requires backend)
function submitToDatabase(data) {
  // This would connect to your database
  fetch("/api/reports", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })
    .then((response) => response.json())
    .then((data) => {
      console.log("Success:", data);
      showSuccessMessage("Report submitted successfully!");
    })
    .catch((error) => {
      console.error("Error:", error);
      showError("Failed to submit report. Please try again.");
    });
}

// Resource Modal Functions
function showResource(type) {
  const resources = {
    legal: {
      title: "Legal Framework Against Ragging",
      content: `
                <h2>Legal Framework Against Ragging</h2>
                <p><strong>Supreme Court Guidelines:</strong></p>
                <ul>
                    <li>Ragging is completely banned in any form</li>
                    <li>Perpetrators can face criminal charges</li>
                    <li>Educational institutions must take strict action</li>
                    <li>Students can be expelled for ragging</li>
                </ul>
                
                <p><strong>UGC Regulations:</strong></p>
                <ul>
                    <li>Anti-ragging committees must be formed</li>
                    <li>Regular awareness programs are mandatory</li>
                    <li>24/7 helpline services required</li>
                    <li>Immediate action on complaints</li>
                </ul>
                
                <p><strong>Penalties:</strong></p>
                <ul>
                    <li>Expulsion from institution</li>
                    <li>Criminal prosecution</li>
                    <li>Fine up to ₹25,000</li>
                    <li>Imprisonment up to 3 years</li>
                </ul>
            `,
    },
    support: {
      title: "Support Groups & Counseling",
      content: `
                <h2>Support Groups & Counseling Services</h2>
                <p><strong>On-Campus Support:</strong></p>
                <ul>
                    <li>Student Welfare Office</li>
                    <li>Counseling Center</li>
                    <li>Anti-Ragging Committee</li>
                    <li>Women's Cell</li>
                </ul>
                
                <p><strong>Professional Counseling:</strong></p>
                <ul>
                    <li>Individual therapy sessions</li>
                    <li>Group therapy programs</li>
                    <li>Stress management workshops</li>
                    <li>Peer support groups</li>
                </ul>
                
                <p><strong>External Resources:</strong></p>
                <ul>
                    <li>National Anti-Ragging Helpline</li>
                    <li>Mental health professionals</li>
                    <li>Legal aid services</li>
                    <li>NGO support groups</li>
                </ul>
            `,
    },
    rights: {
      title: "Student Rights & Protection",
      content: `
                <h2>Your Rights as a Student</h2>
                <p><strong>Right to Safety:</strong></p>
                <ul>
                    <li>Safe learning environment</li>
                    <li>Freedom from harassment</li>
                    <li>Protection from discrimination</li>
                    <li>Right to report incidents</li>
                </ul>
                
                <p><strong>Right to Education:</strong></p>
                <ul>
                    <li>Equal access to facilities</li>
                    <li>Fair treatment by faculty</li>
                    <li>Right to participate in activities</li>
                    <li>Freedom of expression</li>
                </ul>
                
                <p><strong>Right to Support:</strong></p>
                <ul>
                    <li>Access to counseling services</li>
                    <li>Support during difficult times</li>
                    <li>Right to file complaints</li>
                    <li>Protection from retaliation</li>
                </ul>
            `,
    },
    peer: {
      title: "Peer Support & Mentorship",
      content: `
                <h2>Building a Supportive Network</h2>
                <p><strong>Peer Support Programs:</strong></p>
                <ul>
                    <li>Buddy system for freshers</li>
                    <li>Senior student mentors</li>
                    <li>Study groups and clubs</li>
                    <li>Cultural activities</li>
                </ul>
                
                <p><strong>Mentorship Benefits:</strong></p>
                <ul>
                    <li>Academic guidance</li>
                    <li>Career advice</li>
                    <li>Personal development</li>
                    <li>Social integration</li>
                </ul>
                
                <p><strong>How to Get Involved:</strong></p>
                <ul>
                    <li>Join student organizations</li>
                    <li>Participate in orientation programs</li>
                    <li>Attend campus events</li>
                    <li>Connect with classmates</li>
                </ul>
            `,
    },
  };

  const resource = resources[type];
  if (resource) {
    modalContent.innerHTML = resource.content;
    resourceModal.style.display = "block";
    document.body.style.overflow = "hidden";
  }
}

// Close Modal
if (closeModal) {
  closeModal.addEventListener("click", () => {
    resourceModal.style.display = "none";
    document.body.style.overflow = "auto";
  });
}

// Close modal when clicking outside
window.addEventListener("click", (e) => {
  if (e.target === resourceModal) {
    resourceModal.style.display = "none";
    document.body.style.overflow = "auto";
  }
});

// Close modal with Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && resourceModal.style.display === "block") {
    resourceModal.style.display = "none";
    document.body.style.overflow = "auto";
  }
});

// Intersection Observer for Animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = "1";
      entry.target.style.transform = "translateY(0)";
    }
  });
}, observerOptions);

// Observe elements for animation
document.addEventListener("DOMContentLoaded", () => {
  const animatedElements = document.querySelectorAll(
    ".stat-card, .resource-card, .contact-method"
  );

  animatedElements.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(30px)";
    el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    observer.observe(el);
  });
});

// Emergency Contact Click Handlers
document.addEventListener("DOMContentLoaded", () => {
  // Make phone numbers clickable
  const phoneNumbers = document.querySelectorAll(".contact-item p");
  phoneNumbers.forEach((phone) => {
    if (
      phone.textContent.includes("1800") ||
      phone.textContent.includes("100")
    ) {
      phone.style.cursor = "pointer";
      phone.addEventListener("click", () => {
        // In a real app, this would initiate a call
        alert(`Calling ${phone.textContent}`);
      });
    }
  });
});

// Form Enhancement: Auto-fill current date
document.addEventListener("DOMContentLoaded", () => {
  const dateInput = document.getElementById("date");
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.value = today;
  }
});

// Global function for toggling anonymous fields
function toggleAnonymousFields() {
  const anonymousCheckbox = document.getElementById("anonymous");
  const nameField = document.getElementById("name");
  const emailField = document.getElementById("email");
  const nameLabel = document.querySelector('label[for="name"]');
  const emailLabel = document.querySelector('label[for="email"]');

  if (anonymousCheckbox && nameField && emailField && nameLabel && emailLabel) {
    const isAnonymous = anonymousCheckbox.checked;

    if (isAnonymous) {
      // Hide name and email fields for anonymous reports
      nameField.parentElement.classList.add("hidden");
      emailField.parentElement.classList.add("hidden");

      // Clear the fields
      nameField.value = "";
      emailField.value = "";

      // Remove required attributes
      nameField.required = false;
      emailField.required = false;
    } else {
      // Show name and email fields for non-anonymous reports
      nameField.parentElement.classList.remove("hidden");
      emailField.parentElement.classList.remove("hidden");

      // Make email required
      emailField.required = true;
      nameField.required = false; // Name is optional

      // Restore placeholders
      nameField.placeholder = "Enter your name";
      emailField.placeholder = "Enter your email";
    }
  }
}

// Form Enhancement: Character counter for description
document.addEventListener("DOMContentLoaded", () => {
  const descriptionTextarea = document.getElementById("description");
  if (descriptionTextarea) {
    const counter = document.createElement("div");
    counter.className = "char-counter";
    counter.style.cssText = `
            text-align: right;
            font-size: 0.8rem;
            color: #666;
            margin-top: 5px;
        `;
    descriptionTextarea.parentNode.appendChild(counter);

    function updateCounter() {
      const remaining = 1000 - descriptionTextarea.value.length;
      counter.textContent = `${remaining} characters remaining`;
      counter.style.color = remaining < 100 ? "#e74c3c" : "#666";
    }

    descriptionTextarea.addEventListener("input", updateCounter);
    updateCounter();
  }

  // Handle anonymous checkbox for name and email fields
  const anonymousCheckbox = document.getElementById("anonymous");
  const nameField = document.getElementById("name");
  const emailField = document.getElementById("email");
  const nameLabel = document.querySelector('label[for="name"]');
  const emailLabel = document.querySelector('label[for="email"]');

  if (anonymousCheckbox && nameField && emailField && nameLabel && emailLabel) {
    // Add event listener for checkbox changes
    anonymousCheckbox.addEventListener("change", toggleAnonymousFields);

    // Initialize on page load
    toggleAnonymousFields();
  }
});

// Initialize the website
document.addEventListener("DOMContentLoaded", () => {
  console.log("Anti-Ragging Portal initialized successfully!");

  // Add some interactive features
  addScrollProgressBar();
  addBackToTopButton();

  // Set dynamic current year in footer
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});

// Scroll Progress Bar
function addScrollProgressBar() {
  const progressBar = document.createElement("div");
  progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 0%;
        height: 3px;
        background: linear-gradient(90deg, #667eea, #764ba2);
        z-index: 9999;
    `;
  document.body.appendChild(progressBar);

  let ticking = false;
  function updateBar() {
    ticking = false;
    const scrollTop =
      document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight =
      (document.documentElement.scrollHeight || document.body.scrollHeight) -
      window.innerHeight;
    const scrollPercent =
      scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    progressBar.style.width = scrollPercent + "%";
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateBar);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  updateBar();
}

// Back to Top Button
function addBackToTopButton() {
  const backToTop = document.createElement("button");
  backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
  backToTop.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border: none;
        cursor: pointer;
        font-size: 1.2rem;
        box-shadow: 0 5px 20px rgba(102, 126, 234, 0.3);
        transition: all 0.3s ease;
        opacity: 0;
        visibility: hidden;
        z-index: 1000;
    `;

  document.body.appendChild(backToTop);

  window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
      backToTop.style.opacity = "1";
      backToTop.style.visibility = "visible";
    } else {
      backToTop.style.opacity = "0";
      backToTop.style.visibility = "hidden";
    }
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  backToTop.addEventListener("mouseenter", () => {
    backToTop.style.transform = "translateY(-3px)";
    backToTop.style.boxShadow = "0 8px 25px rgba(102, 126, 234, 0.4)";
  });

  backToTop.addEventListener("mouseleave", () => {
    backToTop.style.transform = "translateY(0)";
    backToTop.style.boxShadow = "0 5px 20px rgba(102, 126, 234,0.3)";
  });
}
