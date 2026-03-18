// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();

        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// Simple mobile menu toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        if (navLinks.style.display === 'flex') {
            navLinks.style.flexDirection = 'column';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '70px';
            navLinks.style.right = '20px';
            navLinks.style.background = 'var(--bg-navy)';
            navLinks.style.padding = '20px';
            navLinks.style.borderRadius = '10px';
            navLinks.style.border = '1px solid #333';
        }
    });
}

// Counter Animation
const counters = document.querySelectorAll('.counter');

if (counters.length > 0) {
    const observerOptions = {
        root: null,
        threshold: 0.5
    };

    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = +counter.getAttribute('data-target');
                const duration = 2000; // 2 seconds
                const increment = target / (duration / 16); // 60fps

                let current = 0;

                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.innerText = Math.ceil(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.innerText = target;
                    }
                };

                updateCounter();
                observer.unobserve(counter);
            }
        });
    }, observerOptions);

    counters.forEach(counter => {
        counterObserver.observe(counter);
    });
}

// Function to Toggle Projects (Expand/Collapse)
function toggleProjects(button) {
    const section = button.closest('.project-category-section');
    const hiddenProjects = section.querySelectorAll('.hidden-project');
    const isExpanding = button.innerText.includes('More');

    if (isExpanding) {
        hiddenProjects.forEach(project => {
            project.style.display = 'flex';
            setTimeout(() => {
                project.classList.add('show');
            }, 10);
        });
        button.innerText = 'View Less';
    } else {
        hiddenProjects.forEach(project => {
            project.classList.remove('show');
            setTimeout(() => {
                project.style.display = 'none';
            }, 500); // Wait for CSS transition
        });
        button.innerText = 'View More';
        // Scroll back to category title
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Function to Toggle Certifications (Expand/Collapse)
function toggleCerts(button) {
    const section = button.closest('.cert-category-section');
    const hiddenCerts = section.querySelectorAll('.hidden-cert');
    const isExpanding = button.innerText.includes('More');

    if (isExpanding) {
        hiddenCerts.forEach(cert => {
            cert.style.display = 'flex';
            setTimeout(() => {
                cert.classList.add('show');
            }, 10);
        });
        button.innerText = 'View Less';
    } else {
        hiddenCerts.forEach(cert => {
            cert.classList.remove('show');
            setTimeout(() => {
                cert.style.display = 'none';
            }, 500); // Wait for CSS transition
        });
        button.innerText = 'View More';
        // Scroll back to category title
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
// Function to Trigger Resume Download (Robust Blob-based approach)
async function downloadResume(event) {
    if (event) event.preventDefault();

    const resumePath = 'https://drive.google.com/uc?export=download&id=1vfHmnOQDVTF6IcN853IliVgiRe4xxBF5';
    const fileName = 'Shahzad_Abbas_Data_Scientist_Resume.pdf';

    // Optional: Notify on Resume Download
    // notifyEvent('Resume Downloaded');

    try {
        // Try fetching as a blob to force download dialog
        const response = await fetch(resumePath);
        if (!response.ok) throw new Error('Fetch failed');
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        }, 100);
    } catch (error) {
        // Fallback for local file:// protocol or fetch failures
        const a = document.createElement('a');
        a.href = resumePath;
        a.download = fileName;
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
    return false;
}

/**
 * VISITOR NOTIFICATION & CONTACT FORM LOGIC
 * Requires EmailJS: https://www.emailjs.com/
 */

// 1. Visit Notification (Only once per session)
async function trackVisit() {
    try {
        // Stop if already notified in this session
        if (sessionStorage.getItem('visit_notified')) return;

        const urlParams = new URLSearchParams(window.location.search);
        const visitorEmail = urlParams.get('v');

        let geoData = { city: "Detecting...", country_name: "Detecting...", ip: "Detecting..." };

        try {
            const geoResponse = await fetch('https://ipapi.co/json/');
            if (geoResponse.ok) {
                geoData = await geoResponse.json();
            }
        } catch (e) {
            console.log("Geo lookup failed");
        }

        const visitDetails = {
            name: visitorEmail ? `Tracked: ${visitorEmail}` : "New Organic Visitor",
            email: visitorEmail || "organic_visitor@portfolio.com",
            message: `Visitor Info: ${visitorEmail || 'Organic Traffic'}\n` +
                `Location: ${geoData.city}, ${geoData.country_name}\n` +
                `IP Address: ${geoData.ip}\n` +
                `Direct Page: ${window.location.pathname}`
        };

        console.log('Sending one-time visit alert...');

        emailjs.send("service_032j7cv", "template_sxnvg5p", visitDetails)
            .then(() => {
                console.log("Visit alert sent!");
                // Mark as notified so it doesn't send again during this session
                sessionStorage.setItem('visit_notified', 'true');
            })
            .catch((err) => {
                console.error("Visit alert error:", err);
            });

    } catch (e) {
        console.error('Tracking system error:', e);
    }
}

// 2. Contact Form Handling
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const status = document.getElementById('form-status');
        const btn = contactForm.querySelector('button');

        status.style.display = 'block';
        status.innerHTML = '<span style="color: #38bdf8;">Sending...</span>';
        btn.disabled = true;

        const formData = {
            name: contactForm.name.value,
            email: contactForm.email.value,
            message: contactForm.message.value
        };

        emailjs.send("service_032j7cv", "template_sxnvg5p", formData)
            .then(() => {
                status.innerHTML = '<span style="color: #10b981;">Message sent successfully!</span>';
                contactForm.reset();
            })
            .catch((err) => {
                status.innerHTML = '<span style="color: #ef4444;">Error: ' + err.text + '</span>';
            })
            .finally(() => {
                btn.disabled = false;
                setTimeout(() => { status.style.display = 'none'; }, 5000);
            });
    });
}

// Initialize on load
window.addEventListener('load', trackVisit);
