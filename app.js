// Calendar App - Main Application Logic

// State
let currentDate = new Date();
let events = [];

// DOM Elements
const monthYearEl = document.getElementById('monthYear');
const calendarGridEl = document.getElementById('calendarGrid');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const eventModal = document.getElementById('eventModal');
const eventForm = document.getElementById('eventForm');
const modalTitle = document.getElementById('modalTitle');
const eventIdInput = document.getElementById('eventId');
const eventTitleInput = document.getElementById('eventTitleInput');
const eventDateInput = document.getElementById('eventDate');
const eventTimeInput = document.getElementById('eventTime');
const eventDescriptionInput = document.getElementById('eventDescription');
const deleteEventBtn = document.getElementById('deleteEvent');
const closeModalBtn = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const titleError = document.getElementById('titleError');

// Month names
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Initialize
function init() {
    loadEvents();
    renderCalendar();
    setupEventListeners();
}

// Load events from localStorage
function loadEvents() {
    const stored = localStorage.getItem('calendarEvents');
    if (stored) {
        events = JSON.parse(stored);
    }
}

// Save events to localStorage
function saveEvents() {
    localStorage.setItem('calendarEvents', JSON.stringify(events));
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Format date as YYYY-MM-DD
function formatDate(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Get events for a specific date
function getEventsForDate(dateStr) {
    return events.filter(event => event.date === dateStr);
}

// Render the calendar
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Update header
    monthYearEl.textContent = `${MONTHS[month]} ${year}`;

    // Clear grid
    calendarGridEl.innerHTML = '';

    // Get first day of month and total days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    // Today's date for comparison
    const today = new Date();
    const todayStr = formatDate(today.getFullYear(), today.getMonth(), today.getDate());

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const prevMonth = month === 0 ? 11 : month - 1;
        const prevYear = month === 0 ? year - 1 : year;
        const dateStr = formatDate(prevYear, prevMonth, day);
        createDayCell(day, dateStr, true);
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = formatDate(year, month, day);
        const isToday = dateStr === todayStr;
        createDayCell(day, dateStr, false, isToday);
    }

    // Next month days (fill remaining cells to complete grid)
    const totalCells = firstDay + daysInMonth;
    const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);

    for (let day = 1; day <= remainingCells; day++) {
        const nextMonth = month === 11 ? 0 : month + 1;
        const nextYear = month === 11 ? year + 1 : year;
        const dateStr = formatDate(nextYear, nextMonth, day);
        createDayCell(day, dateStr, true);
    }
}

// Create a day cell
function createDayCell(day, dateStr, isOtherMonth, isToday = false) {
    const cell = document.createElement('div');
    cell.className = 'day-cell';

    if (isOtherMonth) cell.classList.add('other-month');
    if (isToday) cell.classList.add('today');

    // Day number
    const dayNumber = document.createElement('div');
    dayNumber.className = 'day-number';
    dayNumber.textContent = day;
    cell.appendChild(dayNumber);

    // Events for this day
    const dayEvents = getEventsForDate(dateStr);
    if (dayEvents.length > 0) {
        cell.classList.add('has-events');

        // Show up to 2 events
        dayEvents.slice(0, 2).forEach(event => {
            const eventEl = document.createElement('div');
            eventEl.className = 'event-indicator';
            eventEl.textContent = event.time ? `${event.time} ${event.title}` : event.title;
            eventEl.addEventListener('click', (e) => {
                e.stopPropagation();
                openModal(event);
            });
            cell.appendChild(eventEl);
        });

        // Show "+X more" if there are more events
        if (dayEvents.length > 2) {
            const moreEl = document.createElement('div');
            moreEl.className = 'event-more';
            moreEl.textContent = `+${dayEvents.length - 2} more`;
            cell.appendChild(moreEl);
        }
    }

    // Click handler to add new event
    cell.addEventListener('click', () => {
        openModal(null, dateStr);
    });

    calendarGridEl.appendChild(cell);
}

// Open modal
function openModal(event = null, dateStr = null) {
    // Reset form
    eventForm.reset();
    eventIdInput.value = '';
    titleError.classList.remove('visible');
    eventTitleInput.classList.remove('invalid');

    if (event) {
        // Edit mode
        modalTitle.textContent = 'Edit Event';
        eventIdInput.value = event.id;
        eventTitleInput.value = event.title;
        eventDateInput.value = event.date;
        eventTimeInput.value = event.time || '';
        eventDescriptionInput.value = event.description || '';
        deleteEventBtn.style.display = 'block';
    } else {
        // Add mode
        modalTitle.textContent = 'Add Event';
        eventDateInput.value = dateStr || formatDate(
            currentDate.getFullYear(),
            currentDate.getMonth(),
            new Date().getDate()
        );
        deleteEventBtn.style.display = 'none';
    }

    eventModal.classList.add('active');
    eventTitleInput.focus();
}

// Close modal
function closeModal() {
    eventModal.classList.remove('active');
}

// Validate form
function validateForm() {
    let isValid = true;

    // Title validation
    if (!eventTitleInput.value.trim()) {
        eventTitleInput.classList.add('invalid');
        titleError.classList.add('visible');
        isValid = false;
    } else {
        eventTitleInput.classList.remove('invalid');
        titleError.classList.remove('visible');
    }

    return isValid;
}

// Add event
function addEvent(eventData) {
    const newEvent = {
        id: generateId(),
        title: eventData.title.trim(),
        date: eventData.date,
        time: eventData.time || '',
        description: eventData.description.trim()
    };
    events.push(newEvent);
    saveEvents();
    renderCalendar();
}

// Update event
function updateEvent(id, eventData) {
    const index = events.findIndex(e => e.id === id);
    if (index !== -1) {
        events[index] = {
            ...events[index],
            title: eventData.title.trim(),
            date: eventData.date,
            time: eventData.time || '',
            description: eventData.description.trim()
        };
        saveEvents();
        renderCalendar();
    }
}

// Delete event
function deleteEvent(id) {
    if (confirm('Are you sure you want to delete this event?')) {
        events = events.filter(e => e.id !== id);
        saveEvents();
        renderCalendar();
        closeModal();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    prevMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    // Modal close
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    // Close on backdrop click
    eventModal.addEventListener('click', (e) => {
        if (e.target === eventModal) {
            closeModal();
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && eventModal.classList.contains('active')) {
            closeModal();
        }
    });

    // Form submission
    eventForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        const eventData = {
            title: eventTitleInput.value,
            date: eventDateInput.value,
            time: eventTimeInput.value,
            description: eventDescriptionInput.value
        };

        const eventId = eventIdInput.value;

        if (eventId) {
            updateEvent(eventId, eventData);
        } else {
            addEvent(eventData);
        }

        closeModal();
    });

    // Delete button
    deleteEventBtn.addEventListener('click', () => {
        const eventId = eventIdInput.value;
        if (eventId) {
            deleteEvent(eventId);
        }
    });

    // Real-time title validation
    eventTitleInput.addEventListener('input', () => {
        if (eventTitleInput.value.trim()) {
            eventTitleInput.classList.remove('invalid');
            titleError.classList.remove('visible');
        }
    });
}

// Start the app
init();
