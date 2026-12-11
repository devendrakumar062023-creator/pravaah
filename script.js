document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      nav.classList.toggle('open');
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => nav.classList.remove('open'));
    });
  }

  // Hero 3-Image Auto Slider
  const slides = document.querySelectorAll('#heroSlider .hero-slide');
  const dots = document.querySelectorAll('#sliderDots .dot');
  if (slides.length && dots.length) {
    let currentSlide = 0;
    const showSlide = (idx) => {
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      currentSlide = idx;
    };
    dots.forEach((dot, idx) => dot.addEventListener('click', () => showSlide(idx)));
    setInterval(() => showSlide((currentSlide + 1) % slides.length), 4000);
  }

  // FAQ Accordion
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      item.classList.toggle('open');
    });
  });

  // Interactive Month & Day-wise Calendar
  const dateInput = document.getElementById('bookingDate');
  const calDays = document.getElementById('calDays');
  const calMonthLabel = document.getElementById('calMonthLabel');
  const calPrev = document.getElementById('calPrev');
  const calNext = document.getElementById('calNext');
  const selectedDateLabel = document.getElementById('selectedDateLabel');

  if (dateInput && calDays && calMonthLabel) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();
    let selectedDate = new Date(today);

    const formatISO = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const renderCalendar = () => {
      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ];
      calMonthLabel.textContent = `${monthNames[viewMonth]} ${viewYear}`;
      calDays.innerHTML = '';

      const firstDay = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'cal-day empty';
        calDays.appendChild(empty);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const cellDate = new Date(viewYear, viewMonth, day);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cal-day';
        btn.textContent = day;

        if (cellDate < today) btn.disabled = true;
        if (cellDate.getTime() === today.getTime()) btn.classList.add('today');
        if (cellDate.getTime() === selectedDate.getTime()) btn.classList.add('selected');

        btn.addEventListener('click', () => {
          selectedDate = cellDate;
          dateInput.value = formatISO(selectedDate);
          selectedDateLabel.textContent = `Selected: ${selectedDate.toDateString()}`;
          renderCalendar();
        });
        calDays.appendChild(btn);
      }
    };

    dateInput.value = formatISO(selectedDate);
    selectedDateLabel.textContent = `Selected: ${selectedDate.toDateString()}`;
    renderCalendar();

    calPrev.addEventListener('click', () => {
      viewMonth--;
      if (viewMonth < 0) { viewMonth = 11; viewYear--; }
      renderCalendar();
    });
    calNext.addEventListener('click', () => {
      viewMonth++;
      if (viewMonth > 11) { viewMonth = 0; viewYear++; }
      renderCalendar();
    });
  }

  // Google Apps Script Web App URL to log bookings to Google Sheets
  const GOOGLE_SHEET_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbyP8Man5td84-MLyXWSylpMWjZ4N-zjolDEUxbVpB74RvGy_QogskPwgAGstW48aO_b/exec';

  // WhatsApp Booking Form (+ Google Sheet)
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const rawPhone = document.getElementById('phone').value.trim();
      const email = document.getElementById('email')?.value.trim() || '';
      const area = document.getElementById('area').value.trim();
      const serviceType = document.getElementById('serviceType').value;
      const bookingDate = document.getElementById('bookingDate')?.value || '';
      const timeSlot = document.getElementById('timeSlot')?.value || '';

      const confirmBox = document.getElementById('bookingConfirmation');

      // Validate Indian 10-digit mobile number (allows optional +91 or 0 prefix)
      const cleanPhone = rawPhone.replace(/[\s\-()]/g, '').replace(/^(\+91|91|0)/, '');
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        if (confirmBox) {
          confirmBox.hidden = false;
          confirmBox.className = 'booking-confirmation booking-error';
          confirmBox.innerHTML = '<strong>Invalid Mobile Number:</strong> Please enter a valid 10-digit Indian mobile number (starting with 6–9).';
        }
        document.getElementById('phone').focus();
        return;
      }

      // Validate email if provided
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        if (confirmBox) {
          confirmBox.hidden = false;
          confirmBox.className = 'booking-confirmation booking-error';
          confirmBox.innerHTML = '<strong>Invalid Email Address:</strong> Please enter a valid email (e.g. name@example.com).';
        }
        document.getElementById('email').focus();
        return;
      }

      const phone = `+91 ${cleanPhone}`;

      if (GOOGLE_SHEET_WEBAPP_URL) {
        try {
          await fetch(GOOGLE_SHEET_WEBAPP_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, email, area, serviceType, bookingDate, timeSlot }),
          });
        } catch (err) {
          console.error('Google Sheet logging failed:', err);
        }
      }

      if (confirmBox) {
        confirmBox.hidden = false;
        confirmBox.className = 'booking-confirmation';
        confirmBox.innerHTML =
          `<strong>&#10003; Booking Request Confirmed!</strong><br>` +
          `Thank you, <strong>${name}</strong>. Your slot for <strong>${bookingDate}</strong> (${timeSlot}) is registered.` +
          (email ? ` A confirmation email has been sent to <strong>${email}</strong>.` : '');
      }

      const formattedMessage = [
        '*New Water Tank Cleaning Booking - Pravaah Care*',
        `• *Name:* ${name}`,
        `• *Phone:* ${phone}`,
        ...(email ? [`• *Email:* ${email}`] : []),
        `• *Area:* ${area}`,
        `• *Plan:* ${serviceType}`,
        `• *Date:* ${bookingDate}`,
        `• *Time Slot:* ${timeSlot}`,
      ].join('\n');

      window.open(`https://wa.me/917276003674?text=${encodeURIComponent(formattedMessage)}`, '_blank', 'noopener');
    });
  }

  // Auto-Sliding Customer Reviews Carousel
  const reviewSlides = document.querySelectorAll('#reviewsCarousel .review-slide');
  const reviewDots = document.querySelectorAll('#reviewDots .dot');
  if (reviewSlides.length && reviewDots.length) {
    let currentReview = 0;
    const showReview = (idx) => {
      reviewSlides.forEach((s, i) => s.classList.toggle('active', i === idx));
      reviewDots.forEach((d, i) => d.classList.toggle('active', i === idx));
      currentReview = idx;
    };
    reviewDots.forEach((dot, idx) => dot.addEventListener('click', () => showReview(idx)));
    setInterval(() => showReview((currentReview + 1) % reviewSlides.length), 4500);
  }

  // Click-to-Zoom Lightbox for Service Flyers
  document.querySelectorAll('.service-flyer-card img').forEach((img) => {
    img.addEventListener('click', () => {
      const overlay = document.createElement('div');
      overlay.className = 'img-lightbox';
      overlay.innerHTML = `<img src="${img.src}" alt="${img.alt}" />`;
      overlay.addEventListener('click', () => overlay.remove());
      document.body.appendChild(overlay);
    });
  });

  // Scroll Reveal Animations
  const revealTargets = document.querySelectorAll('.card, .process-step, .area-box, .faq-item, .booking-split-card');
  if ('IntersectionObserver' in window && revealTargets.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }
});
