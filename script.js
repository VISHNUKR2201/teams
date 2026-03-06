document.addEventListener('DOMContentLoaded', () => {
    // --- Dropdown Management ---
    const setupDropdowns = () => {
        const dropdowns = {
            'call-btn': 'call-dropdown',
            'more-btn': 'more-dropdown',
            'group-add-btn': 'group-add-dropdown',
            'action-search-btn': 'action-search-dropdown',
            'profile-avatar-btn': 'profile-dropdown'
        };

        const closeAllDropdowns = () => {
            Object.values(dropdowns).forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.remove('show');
            });
            Object.keys(dropdowns).forEach(id => {
                const btn = document.getElementById(id);
                if (btn) btn.classList.remove('active');
            });
        };

        Object.entries(dropdowns).forEach(([btnId, menuId]) => {
            const btn = document.getElementById(btnId);
            const menu = document.getElementById(menuId);
            if (btn && menu) {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const isShown = menu.classList.contains('show');
                    closeAllDropdowns();
                    if (!isShown) {
                        menu.classList.add('show');
                        btn.classList.add('active');
                    }
                });
                menu.addEventListener('click', (e) => e.stopPropagation());
            }
        });

        document.addEventListener('click', closeAllDropdowns);
    };
    setupDropdowns();

    // --- Authentication & Profile Management ---
    const checkAuth = () => {
        const session = JSON.parse(localStorage.getItem('teams_session'));
        if (!session) {
            window.location.href = 'login.html';
            return;
        }

        // Update Profile UI
        const topAvatarText = document.getElementById('top-avatar-text');
        const menuAvatarText = document.getElementById('menu-avatar-text');
        const menuProfileName = document.getElementById('menu-profile-name');

        if (session.name) {
            const initials = session.name.split(' ').map(n => n[0]).join('').toUpperCase();
            if (topAvatarText) topAvatarText.textContent = initials;
            if (menuAvatarText) menuAvatarText.textContent = initials;
            if (menuProfileName) menuProfileName.textContent = session.name;
        }
    };

    const setupSignOut = () => {
        const signOutBtn = document.getElementById('sign-out-btn');
        if (signOutBtn) {
            signOutBtn.addEventListener('click', () => {
                localStorage.removeItem('teams_session');
                window.location.href = 'login.html';
            });
        }
    };

    checkAuth();
    setupSignOut();

    // --- Menu Toggle & Rail Visibility ---
    const menuToggle = document.getElementById('menu-toggle');
    const appRail = document.querySelector('.app-rail');
    
    if (menuToggle && appRail) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            appRail.classList.toggle('collapsed');
        });
    }

    // --- App Rail Navigation ---
    const railItems = document.querySelectorAll('.rail-item');
    const activitySidebar = document.getElementById('activity-sidebar');
    const chatSidebar = document.getElementById('chat-sidebar');
    const calendarSidebar = document.getElementById('calendar-sidebar');
    const chatMainArea = document.getElementById('main-content-area');
    const calendarMainArea = document.getElementById('calendar-main-area');

    railItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            railItems.forEach(r => r.classList.remove('active'));
            item.classList.add('active');

            const callsView = document.getElementById('calls-view');
            const teamsView = document.getElementById('teams-view');
            const onedriveView = document.getElementById('onedrive-view');
            const copilotView = document.getElementById('copilot-view');
            const appsView = document.getElementById('apps-view');

            [activitySidebar, chatSidebar, calendarSidebar, chatMainArea, calendarMainArea, callsView, teamsView, onedriveView, copilotView, appsView].forEach(el => {
                if (el) el.style.display = 'none';
            });

            // Reset mobile view state
            document.querySelectorAll('.main-area').forEach(ma => ma.classList.remove('mobile-active'));
            
            // Auto-collapse rail on mobile selection
            if (window.innerWidth <= 768 && appRail) {
                appRail.classList.add('collapsed');
            }

            if (target === 'activity') {
                if (activitySidebar) activitySidebar.style.display = 'flex';
                if (chatMainArea) chatMainArea.style.display = 'flex';
            } else if (target === 'chat') {
                if (chatSidebar) chatSidebar.style.display = 'flex';
                if (chatMainArea) chatMainArea.style.display = 'flex';
            } else if (target === 'calendar') {
                if (calendarSidebar) calendarSidebar.style.display = 'flex';
                if (calendarMainArea) {
                    calendarMainArea.style.display = 'flex';
                    if (window.innerWidth <= 768) calendarMainArea.classList.add('mobile-active');
                }
            } else if (target === 'calls') {
                if (callsView) {
                    callsView.style.display = 'flex';
                    const main = callsView.querySelector('.main-area');
                    if (main && window.innerWidth <= 768) main.classList.add('mobile-active');
                }
                populateCallHistory();
            } else if (target === 'teams') {
                if (teamsView) {
                    teamsView.style.display = 'flex';
                    const main = teamsView.querySelector('.main-area');
                    if (main && window.innerWidth <= 768) main.classList.add('mobile-active');
                }
            } else if (target === 'onedrive') {
                if (onedriveView) {
                    onedriveView.style.display = 'flex';
                    const main = onedriveView.querySelector('.main-area');
                    if (main && window.innerWidth <= 768) main.classList.add('mobile-active');
                }
            } else if (target === 'copilot') {
                if (copilotView) {
                    copilotView.style.display = 'flex';
                    const main = copilotView.querySelector('.main-area');
                    if (main && window.innerWidth <= 768) main.classList.add('mobile-active');
                }
            } else if (target === 'apps') {
                if (appsView) {
                    appsView.style.display = 'flex';
                    const main = appsView.querySelector('.main-area');
                    if (main && window.innerWidth <= 768) main.classList.add('mobile-active');
                }
            }
        });
    });

    // --- Chat & Activity Interaction ---
    const activityItems = document.querySelectorAll('.feed-item');
    const chatListItems = document.querySelectorAll('.chat-list-item');
    const mainContentArea = document.getElementById('main-content-area');
    const backBtn = document.getElementById('back-btn');
    const currentNameEl = document.getElementById('current-name');
    const currentAvatarEl = document.getElementById('current-avatar');

    const chatMessagesData = {
        'Chris Taylor': [
            { type: 'divider', content: 'Thursday, February 26' },
            { type: 'sent', time: '2/26 6:46 AM', content: 'Today I have a medical emergency and need to take my mother for a check-up, so I request to work from home today.' },
            { type: 'received', time: '2/26 10:32 AM', sender: 'Chris Taylor', avatar: 'CT', content: 'Sure thing, Alex. Take care.' },
            { type: 'sent', time: '2/26 10:39 AM', content: 'Thank you' }
        ],
        'Michael Chen': [
            { type: 'received', time: '3/5 11:20 AM', sender: 'Michael Chen', avatar: 'MC', content: 'Hey Alex, could you review the new project proposal?' },
            { type: 'sent', time: '3/5 11:45 AM', content: 'Sure, I will take a look after the meeting.' },
            { type: 'received', time: '3/5 1:15 PM', sender: 'Michael Chen', avatar: 'MC', content: 'Thanks! Let me know if you have any questions.' }
        ],
        'Sarah Jenkins': [
            { type: 'received', time: '3/5 9:00 AM', sender: 'Sarah Jenkins', avatar: 'SJ', content: 'I have added you to the Design Team group.' },
            { type: 'sent', time: '3/5 9:05 AM', content: 'Great, thanks for the invite Sarah!' }
        ],
        'Daily Scrum': [
            { type: 'divider', content: 'Today' },
            { type: 'received', time: '10:00 AM', sender: 'Daily Scrum', avatar: 'DS', content: 'Meeting started. Join now if you are available.' }
        ]
    };

    const updateChatMessages = (name) => {
        const chatMessagesContainer = document.getElementById('chat-messages');
        if (!chatMessagesContainer) return;

        const messages = chatMessagesData[name] || [
            { type: 'received', time: 'Just now', sender: name, avatar: name.split(' ').map(n => n[0]).join(''), content: `Starting a new conversation with ${name}.` }
        ];

        chatMessagesContainer.innerHTML = messages.map(msg => {
            if (msg.type === 'divider') {
                return `<div class="date-divider" style="display: flex; align-items: center; justify-content: center; margin: 16px 0; color: var(--text-muted); font-size: 11px;">${msg.content}</div>`;
            }
            if (msg.type === 'sent') {
                return `
                    <div class="message-group mine" style="width: 100%; max-width: 100%;">
                        <div class="message-meta right-align" style="margin-bottom: 4px;">
                            <span class="msg-time">${msg.time}</span>
                        </div>
                        <div class="message-bubble my-message" style="width: 100%; max-width: 100%; padding: 12px 16px;">
                            ${msg.content}
                        </div>
                    </div>`;
            }
            return `
                <div class="message-group">
                    <div class="message-meta-external" style="margin-bottom: 4px;">
                        <div class="avatar msg-avatar" style="background-color: var(--accent-color); color: #fff; font-size: 14px; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px;">
                            ${msg.avatar}
                        </div>
                        <div class="msg-sender-info">
                            <span class="msg-sender">${msg.sender}</span>
                            <span class="msg-time">${msg.time}</span>
                        </div>
                    </div>
                    <div class="message-bubble external-message" style="margin-left: 44px; padding: 8px 12px; max-width: 100%;">
                        ${msg.content}
                    </div>
                </div>`;
        }).join('');
    };

    const updateHeader = (name, avatarEl) => {
        if (currentNameEl) currentNameEl.textContent = name;
        const storylineName = document.querySelector('#storyline-view h2');
        if (storylineName) storylineName.textContent = name;

        if (avatarEl && currentAvatarEl) {
            let bgImage = avatarEl.style.backgroundImage || 'none';
            let bgColor = avatarEl.style.backgroundColor || 'transparent';
            let color = avatarEl.style.color || 'inherit';
            let text = '';

            if (avatarEl.tagName.toLowerCase() === 'img') bgImage = `url("${avatarEl.src}")`;
            if (bgColor !== 'transparent') {
                text = Array.from(avatarEl.childNodes)
                    .filter(n => n.nodeType === Node.TEXT_NODE)
                    .map(n => n.textContent.trim()).join('');
            }

            currentAvatarEl.style.backgroundImage = bgImage;
            currentAvatarEl.style.backgroundColor = bgColor;
            currentAvatarEl.style.color = color;
            currentAvatarEl.textContent = text;
        }
    };
    // --- Unified Mobile/Desktop Sidebar Interaction ---
    document.addEventListener('click', (e) => {
        const sidebarItem = e.target.closest('.team-item, .onedrive-list-item, .history-item, .chat-list-item, .feed-item, .onedrive-card, .app-store-card');
        if (!sidebarItem) return;

        // 1. Update active states
        const allItems = document.querySelectorAll('.team-item, .onedrive-list-item, .history-item, .chat-list-item, .feed-item, .onedrive-card, .app-store-card');
        allItems.forEach(i => {
            i.classList.remove('active-item', 'active-chat');
        });
        
        const isActiveChat = sidebarItem.classList.contains('chat-list-item');
        sidebarItem.classList.add(isActiveChat ? 'active-chat' : 'active-item');
        sidebarItem.classList.remove('unread');

        // 2. Chat/Activity specific updates
        if (sidebarItem.classList.contains('chat-list-item') || sidebarItem.classList.contains('feed-item')) {
            const nameEl = sidebarItem.querySelector('.sender') || sidebarItem.querySelector('.chat-desc');
            const name = nameEl ? nameEl.textContent.trim() : '';
            const avatar = sidebarItem.querySelector('.avatar');
            updateHeader(name, avatar);
            updateChatMessages(name);
        }

        // 3. Mobile transition
        if (window.innerWidth <= 768) {
            const parentView = sidebarItem.closest('.content-view, .app-body');
            if (parentView) {
                const mainArea = parentView.querySelector('.main-area');
                if (mainArea) mainArea.classList.add('mobile-active');
            } else {
                // Fallback for Chat/Activity top-level views
                const mainContentArea = document.getElementById('main-content-area');
                if (mainContentArea) mainContentArea.classList.add('mobile-active');
            }
        }
    });

    // --- Activity Filtering ---
    const activityFilterChips = document.querySelectorAll('#activity-filter-chips .filter-chip');
    const feedItems = document.querySelectorAll('.feed-item');

    activityFilterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            activityFilterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            const filter = chip.getAttribute('data-filter');
            feedItems.forEach(item => {
                if (filter === 'all') {
                    item.style.display = 'flex';
                } else if (filter === 'unread') {
                    item.style.display = item.classList.contains('unread') ? 'flex' : 'none';
                } else {
                    const type = item.getAttribute('data-type');
                    item.style.display = (type === filter) ? 'flex' : 'none';
                }
            });
        });
    });

    // --- Chat Sidebar Accordions ---
    const setupAccordion = (headerId, listId) => {
        const header = document.getElementById(headerId);
        const list = document.getElementById(listId);
        if (header && list) {
            header.addEventListener('click', () => {
                const icon = header.querySelector('.toggle-icon');
                const isHidden = list.style.display === 'none';
                list.style.display = isHidden ? 'flex' : 'none';
                if (icon) {
                    icon.textContent = isHidden ? 'expand_more' : 'chevron_right';
                }
            });
        }
    };
    setupAccordion('favorites-header', 'favorites-list');
    setupAccordion('chats-header', 'chats-list');

    // --- Chat Sidebar Filtering ---
    const chatFilterChips = document.querySelectorAll('#chat-filter-chips .filter-chip');
    const allChatItems = document.querySelectorAll('.chat-list-item');

    chatFilterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            chatFilterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');

            const filter = chip.getAttribute('data-filter');

            allChatItems.forEach(item => {
                const type = item.getAttribute('data-type');
                const isUnread = item.classList.contains('unread');

                if (filter === 'unread') {
                    item.style.display = isUnread ? 'flex' : 'none';
                } else if (filter === 'chats') {
                    item.style.display = (type === 'chat') ? 'flex' : 'none';
                } else if (filter === 'channels') {
                    item.style.display = (type === 'channel') ? 'flex' : 'none';
                } else if (filter === 'meetings') {
                    item.style.display = (type === 'meeting') ? 'flex' : 'none';
                } else {
                    item.style.display = 'flex';
                }
            });
        });
    });

    // Global Mobile Back Button Handler
    const backButtons = document.querySelectorAll('.mobile-back-btn');
    backButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Special case for calendar: if toggle is clicked, show sidebar
            if (btn.id === 'calendar-mobile-toggle') {
                const calSidebar = document.getElementById('calendar-sidebar');
                if (calSidebar) {
                    const isHidden = calSidebar.style.display === 'none';
                    calSidebar.style.display = isHidden ? 'flex' : 'none';
                    calSidebar.style.width = '100%';
                    calSidebar.style.position = 'absolute';
                    calSidebar.style.zIndex = '30';
                    return;
                }
            }

            document.querySelectorAll('.main-area').forEach(ma => {
                ma.classList.remove('mobile-active');
            });
        });
    });

    // Handle interaction for new views on mobile (Teams, OneDrive, Calls)
    // Using event delegation for robust mobile transitions
    const appContainer = document.querySelector('.app-container');
    if (appContainer) {
        appContainer.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                const sidebarItem = e.target.closest('.team-item, .onedrive-list-item, .history-item, .chat-list-item, .feed-item, .onedrive-card, .app-store-card');
                if (sidebarItem) {
                    const parentView = sidebarItem.closest('.content-view, .app-body');
                    if (parentView) {
                        const mainArea = parentView.querySelector('.main-area');
                        if (mainArea) mainArea.classList.add('mobile-active');
                    } else {
                        // For Activity and Chat which are top-level siblings
                        const mainContentArea = document.getElementById('main-content-area');
                        if (mainContentArea) mainContentArea.classList.add('mobile-active');
                    }
                }
            }
        });
    }



    // --- Calendar Features ---

    // Toggle Year/Month Picker & Year Navigation
    const yearToggle = document.getElementById('year-toggle');
    const monthGrid = document.getElementById('month-grid');
    const miniCalendarDays = document.getElementById('mini-calendar-days-view');
    const yearChevron = document.getElementById('year-chevron');
    const yearValEl = document.getElementById('year-val');
    const yearUp = document.getElementById('year-up');
    const yearDown = document.getElementById('year-down');

    if (yearToggle && monthGrid && miniCalendarDays) {
        yearToggle.addEventListener('click', () => {
            const isMonthView = monthGrid.style.display !== 'none';
            monthGrid.style.display = isMonthView ? 'none' : 'grid';
            miniCalendarDays.style.display = isMonthView ? 'block' : 'none';
            // expand_more = V shape (click to open), expand_less = A shape (click to close)
            if (yearChevron) yearChevron.textContent = isMonthView ? 'expand_more' : 'expand_less';

            // When opening picker, show Year only. When closing, show full Month Year (or default)
            if (!isMonthView && yearValEl) {
                const yearMatch = yearValEl.textContent.match(/\d{4}/);
                if (yearMatch) yearValEl.textContent = yearMatch[0];
            }
        });
    }

    if (yearUp && yearDown && yearValEl) {
        yearUp.addEventListener('click', (e) => {
            e.stopPropagation();
            const yearMatch = yearValEl.textContent.match(/\d{4}/);
            if (yearMatch) {
                let year = parseInt(yearMatch[0]);
                yearValEl.textContent = yearValEl.textContent.replace(yearMatch[0], year + 1);
            }
        });
        yearDown.addEventListener('click', (e) => {
            e.stopPropagation();
            const yearMatch = yearValEl.textContent.match(/\d{4}/);
            if (yearMatch) {
                let year = parseInt(yearMatch[0]);
                yearValEl.textContent = yearValEl.textContent.replace(yearMatch[0], year - 1);
            }
        });
    }

    // Month Selector
    const monthItems = document.querySelectorAll('.month-item');
    monthItems.forEach((item, index) => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

            monthItems.forEach(m => m.classList.remove('active-month'));
            item.classList.add('active-month');

            // Switch back to days view
            if (monthGrid && miniCalendarDays) {
                monthGrid.style.display = 'none';
                miniCalendarDays.style.display = 'block';
                if (yearChevron) yearChevron.textContent = 'expand_more';

                // Update header to "Month Year"
                if (yearValEl) {
                    const yearMatch = yearValEl.textContent.match(/\d{4}/);
                    const currentYear = yearMatch ? yearMatch[0] : "2026";
                    yearValEl.textContent = `${monthNames[index]} ${currentYear}`;
                }
            }
        });
    });

    // Mini Calendar Date Highlight
    const dayCells = document.querySelectorAll('.mini-calendar-grid div:not([style*="color: var(--text-muted)"])');
    dayCells.forEach(cell => {
        cell.addEventListener('click', (e) => {
            e.stopPropagation();
            dayCells.forEach(c => {
                c.style.backgroundColor = 'transparent';
                c.style.color = 'inherit';
                c.style.borderRadius = '0';
            });
            cell.style.backgroundColor = 'var(--accent-color)';
            cell.style.color = '#fff';
            cell.style.borderRadius = '50%';
            cell.style.width = '24px';
            cell.style.height = '24px';
            cell.style.display = 'flex';
            cell.style.alignItems = 'center';
            cell.style.justifyContent = 'center';
            cell.style.margin = '0 auto';
        });
    });

    // Calendar List Accordion Toggle
    const calSectionHeaders = document.querySelectorAll('.calendar-list-section .section-header');
    calSectionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const list = header.nextElementSibling;
            const icon = header.querySelector('.material-symbols-outlined');
            if (list && list.classList.contains('calendar-items')) {
                const isHidden = list.style.display === 'none';
                list.style.display = isHidden ? 'block' : 'none';
                if (icon && (icon.textContent === 'expand_more' || icon.textContent === 'chevron_right')) {
                    icon.textContent = isHidden ? 'expand_more' : 'chevron_right';
                }
            }
        });
    });

    // Calendar List Item Toggling
    const calendarListItems = document.querySelectorAll('.calendar-list-item');
    calendarListItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent accordion toggle if items are clicked
            const check = item.querySelector('.material-symbols-outlined.checked');
            const radio = item.querySelector('.calendar-radio');
            if (check) {
                const isSelected = check.textContent === 'check_circle';
                check.textContent = isSelected ? 'radio_button_unchecked' : 'check_circle';
                check.style.color = isSelected ? 'var(--text-muted)' : '#4ecbcf';
            } else if (radio) {
                const isSelected = item.classList.toggle('selected');
                item.style.backgroundColor = isSelected ? 'rgba(91, 95, 199, 0.1)' : 'transparent';
            }
        });
    });

    // Time Marker Position
    const updateMarker = () => {
        const marker = document.getElementById('current-time-marker');
        if (!marker) return;
        const now = new Date();
        const start = 8; // 8 AM
        const hour = now.getHours() + now.getMinutes() / 60;
        const offset = hour - start;
        if (offset >= 0 && offset <= 11) {
            marker.style.top = `${offset * 60}px`;
            marker.style.display = 'block';
        } else {
            marker.style.display = 'none';
        }
    };
    updateMarker();
    setInterval(updateMarker, 60000);

    // Week Navigation logic
    let currentWeekOffset = 0;
    // Base date: Monday, March 2, 2026
    const baseDate = new Date(2026, 2, 2);

    const weekPrev = document.getElementById('week-prev');
    const weekNext = document.getElementById('week-next');
    const dateRangeDisplay = document.getElementById('date-range-display');
    const eventsLayer = document.getElementById('calendar-events-layer');
    const todayIndicator = document.getElementById('today-indicator');

    const mockEvents = {
        0: [ // Mar 2-6
            { day: 4, title: 'Stand Up Call - Themes', time: '10:00 AM - 11:00 AM', top: 120, height: 60 }
        ],
        1: [ // Mar 9-13
            { day: 2, title: 'Product Review', time: '11:00 AM - 12:00 PM', top: 180, height: 60 },
            { day: 4, title: 'Team Sync', time: '2:00 PM - 3:00 PM', top: 360, height: 60 }
        ],
        "-1": [ // Feb 23-27
            { day: 1, title: 'Budget Planning', time: '9:00 AM - 10:00 AM', top: 60, height: 60 },
            { day: 3, title: 'Interview: Frontend Developer', time: '1:00 PM - 2:00 PM', top: 300, height: 60 }
        ],
        9: [ // May 4-8 (9 weeks offset from Mar 2)
            { day: 1, title: 'Stand Up Call - Themes', time: '10:00 AM', top: 120, height: 60 },
            { day: 2, title: 'Stand Up Call - Themes', time: '10:00 AM', top: 120, height: 60 },
            { day: 3, title: 'Stand Up Call - Themes', time: '10:00 AM', top: 120, height: 60 },
            { day: 4, title: 'Stand Up Call - Themes', time: '10:00 AM', top: 120, height: 60 },
            { day: 5, title: 'Stand Up Call - Themes', time: '10:00 AM', top: 120, height: 60 }
        ]
    };

    function updateCalendarGrid(offset) {
        currentWeekOffset = offset;
        const currentMonday = new Date(baseDate);
        currentMonday.setDate(baseDate.getDate() + (offset * 7));

        const currentFriday = new Date(currentMonday);
        currentFriday.setDate(currentMonday.getDate() + 4);

        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

        // Update Header Text: "Month Day-Day, Year"
        let rangeText = "";
        if (currentMonday.getMonth() === currentFriday.getMonth()) {
            rangeText = `${monthNames[currentMonday.getMonth()]} ${currentMonday.getDate()}-${currentFriday.getDate()}, ${currentMonday.getFullYear()}`;
        } else {
            rangeText = `${monthNames[currentMonday.getMonth()]} ${currentMonday.getDate()} - ${monthNames[currentFriday.getMonth()]} ${currentFriday.getDate()}, ${currentMonday.getFullYear()}`;
        }
        if (dateRangeDisplay) dateRangeDisplay.textContent = rangeText;

        // Update Day Numbers
        for (let i = 1; i <= 5; i++) {
            const dayEl = document.getElementById(`day-${i}-num`);
            const d = new Date(currentMonday);
            d.setDate(currentMonday.getDate() + (i - 1));
            if (dayEl) dayEl.textContent = d.getDate();

            // Highlight today marker only on the "base" week (offset 0)
            const header = document.getElementById(`day-header-${i}`);
            if (header) {
                if (offset === 0 && i === 4) { // Mocking "Today" as Thursday March 5
                    header.style.backgroundColor = 'rgba(91, 95, 199, 0.05)';
                    if (todayIndicator) todayIndicator.style.display = 'block';
                } else {
                    header.style.backgroundColor = 'transparent';
                    if (i === 4 && todayIndicator) todayIndicator.style.display = 'none';
                }
            }
        }

        // Update Events
        if (eventsLayer) {
            eventsLayer.innerHTML = '';
            const events = mockEvents[offset] || [];
            events.forEach(ev => {
                const eventDiv = document.createElement('div');
                eventDiv.className = 'calendar-event';
                // Day 1 spans column 1 of layer (which is col 2 of grid), etc.
                const left = ((ev.day - 1) * 20); // 20% width per day
                eventDiv.style.cssText = `
                    position: absolute; 
                    top: ${ev.top}px; 
                    left: ${left}%; 
                    width: 20%; 
                    height: ${ev.height}px; 
                    background-color: #234b4e; 
                    border-left: 3px solid #4ecbcf; 
                    padding: 4px 8px; 
                    font-size: 13px; 
                    color: #fff; 
                    z-index: 5; 
                    pointer-events: auto;
                    cursor: pointer;
                `;
                eventDiv.innerHTML = `
                    <div style="font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${ev.title}</div>
                    <div style="font-size: 11px; opacity: 0.8; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${ev.time}; Microsoft Teams Meeting</div>
                `;
                eventsLayer.appendChild(eventDiv);
            });
        }
    }

    if (weekPrev) {
        weekPrev.addEventListener('click', () => updateCalendarGrid(currentWeekOffset - 1));
    }
    if (weekNext) {
        weekNext.addEventListener('click', () => updateCalendarGrid(currentWeekOffset + 1));
    }

    // Initialize with current week
    updateCalendarGrid(0);

    // Calendar Toolbar Dropdowns
    const setupCalDropdown = (btnId, menuId) => {
        const btn = document.getElementById(btnId);
        const menu = document.getElementById(menuId);
        if (btn && menu) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isHidden = menu.style.display === 'none' || menu.style.display === '';

                // Close all other dropdowns
                document.querySelectorAll('.calendar-dropdown-menu').forEach(m => m.style.display = 'none');

                if (isHidden) {
                    menu.style.display = 'block';
                } else {
                    menu.style.display = 'none';
                }
            });
        }
    };
    setupCalDropdown('calendar-view-dropdown-btn', 'calendar-view-menu');
    setupCalDropdown('calendar-filter-dropdown-btn', 'calendar-filter-menu');
    setupCalDropdown('meet-now-dropdown-btn', 'meet-now-menu');
    setupCalDropdown('meet-now-btn', 'meet-now-menu'); // Also main button
    setupCalDropdown('new-meeting-dropdown-btn', 'new-meeting-menu');
    setupCalDropdown('new-meeting-btn', 'new-meeting-menu'); // Also main button

    const newMeetingBtn = document.getElementById('new-meeting-btn');
    const newMeetingModal = document.getElementById('new-meeting-modal');
    if (newMeetingBtn && newMeetingModal) {
        newMeetingBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            newMeetingModal.style.display = 'flex';
        });
    }

    // Close all dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        document.querySelectorAll('.calendar-dropdown-menu').forEach(menu => {
            if (menu.style.display === 'block') {
                const container = menu.closest('.dropdown-container');
                if (container && !container.contains(e.target)) {
                    menu.style.display = 'none';
                }
            }
        });
    });

    // --- Chat Logic ---
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const chatMessages = document.getElementById('chat-messages');

    if (messageInput && sendBtn && chatMessages) {
        const sendMessage = () => {
            const text = messageInput.value.trim();
            if (!text) return;
            const now = new Date();
            const time = `Today ${now.getHours() % 12 || 12}:${now.getMinutes().toString().padStart(2, '0')} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
            const msg = document.createElement('div');
            msg.className = 'message-group mine';
            msg.innerHTML = `<div class="message-meta right-align"><span class="msg-time">${time}</span></div><div class="message-bubble my-message">${text}</div>`;
            chatMessages.appendChild(msg);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            messageInput.value = '';
            sendBtn.classList.remove('active');
        };

        sendBtn.addEventListener('click', sendMessage);
        messageInput.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
        messageInput.addEventListener('input', () => sendBtn.classList.toggle('active', messageInput.value.trim().length > 0));
    }

    // Tab Switching
    document.querySelectorAll('.chat-tab[data-target]').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.chat-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const target = tab.getAttribute('data-target');
            document.querySelectorAll('.content-view').forEach(v => v.classList.toggle('active-view', v.id === target));
        });
    });

    // --- Calls Logic ---
    const historyList = document.getElementById('history-list');
    const voicemailEmptyState = document.getElementById('voicemail-empty-state');
    const historyFilterBtn = document.getElementById('history-filter-btn');
    const historyFilterMenu = document.getElementById('history-filter-menu');

    const callData = [
        { name: 'Chris Taylor', time: 'Wednesday', duration: '43s', type: 'outgoing', avatar: 'CT' },
        { name: 'Emily Davis', time: '2/25/2026', duration: '1m 26s', type: 'incoming', avatar: 'ED' },
        { name: 'Emily Davis', time: '2/24/2026', duration: '5m 34s', type: 'outgoing', avatar: 'ED' },
        { name: 'Emily Davis', time: '2/24/2026', duration: '', type: 'missed incoming', avatar: 'ED' },
        { name: 'Chris Taylor', time: '2/24/2026', duration: '1m 4s', type: 'outgoing', avatar: 'CT' },
        { name: 'Emily Davis', time: '2/4/2026', duration: '', type: 'missed incoming', avatar: 'ED' },
        { name: 'Olivia Brown', time: '1/28/2026', duration: '', type: 'outgoing', avatar: 'OB' },
        { name: 'Olivia Brown', time: '1/27/2026', duration: '8s', type: 'outgoing', avatar: 'OB' },
        { name: 'William Anderson', time: 'Wednesday', duration: '', type: 'missed incoming', avatar: 'WA' },
        { name: 'William Anderson', time: '12/3/2025', duration: '4m 15s', type: 'incoming', avatar: 'WA' },
        { name: 'William Anderson', time: '12/2/2025', duration: '', type: 'outgoing', avatar: 'WA' }
    ];

    function populateCallHistory(filter = 'All') {
        if (!historyList) return;
        historyList.innerHTML = '';

        if (filter === 'Voicemail') {
            historyList.style.display = 'none';
            if (voicemailEmptyState) voicemailEmptyState.style.display = 'flex';
            return;
        }

        historyList.style.display = 'block';
        if (voicemailEmptyState) voicemailEmptyState.style.display = 'none';

        const filtered = filter === 'All' ? callData : callData.filter(c => {
            if (filter === 'Missed') return c.type.includes('missed');
            return c.type === filter.toLowerCase();
        });

        filtered.forEach(call => {
            const item = document.createElement('div');
            item.className = 'history-item';
            const isMissed = call.type.includes('missed');
            const typeIcon = isMissed ? 'call_missed' : (call.type === 'incoming' ? 'call_received' : 'call_made');
            const typeColor = isMissed ? '#f28b82' : 'var(--text-secondary)';

            item.innerHTML = `
                <div class="avatar-indicator">
                    <div class="avatar" style="background-color: ${call.avatar === 'SN' ? '#d0e7ff' : (call.avatar === 'SS' ? '#e1d9f3' : '#fde2e1')}; color: #333; font-weight: 600; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; position: relative;">
                        ${call.avatar}
                        <span class="material-symbols-outlined sub-icon" style="color: ${typeColor}; font-size: 10px; position: absolute; bottom: -2px; right: -2px; background: var(--bg-app); border-radius: 50%; padding: 1px;">${typeIcon}</span>
                    </div>
                </div>
                <div style="flex: 1; margin-left: 12px;">
                    <div style="font-weight: 500; font-size: 13px; color: #fff;">${call.name}</div>
                    <div style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: ${isMissed ? '#f28b82' : '#a19f9d'}; font-weight: 400;">
                        <span class="material-symbols-outlined" style="font-size: 14px; transform: scaleX(${call.type === 'outgoing' ? 1 : -1});">${typeIcon}</span>
                        ${call.type.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </div>
                </div>
                <div class="item-meta" style="text-align: right; min-width: 80px;">
                    <div style="font-size: 11px; color: #a19f9d;">${call.time}</div>
                    <div style="font-size: 11px; color: #8a8886;">${call.duration}</div>
                </div>
                <div class="call-actions">
                    <span class="material-symbols-outlined action-icon">more_horiz</span>
                    <button class="call-hover-btn">
                        <span class="material-symbols-outlined" style="font-size: 16px;">call</span>
                        Call
                    </button>
                </div>
            `;
            historyList.appendChild(item);
        });
    }

    window.setHistoryFilter = (filter) => {
        // Toggle active class on pills
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.toggle('active', chip.textContent === filter);
        });
        populateCallHistory(filter);
    };


    // Modal Logic
    const speedDialModal = document.getElementById('speed-dial-modal');
    const addSpeedDialBtn = document.getElementById('add-speed-dial-btn');
    const closeModalX = document.getElementById('close-modal-x');
    const cancelModalBtn = document.getElementById('cancel-modal-btn');

    const toggleModal = (show) => {
        if (speedDialModal) speedDialModal.style.display = show ? 'flex' : 'none';
    };

    if (addSpeedDialBtn) addSpeedDialBtn.addEventListener('click', () => toggleModal(true));
    if (closeModalX) closeModalX.addEventListener('click', () => toggleModal(false));
    if (cancelModalBtn) cancelModalBtn.addEventListener('click', () => toggleModal(false));
    if (speedDialModal) speedDialModal.addEventListener('click', (e) => {
        if (e.target === speedDialModal) toggleModal(false);
    });

    // Custom Filters/Sections
    const filterReset = document.getElementById('activity-filter-btn');
    if (filterReset) filterReset.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    });

    // --- Loading Screen Logic ---
    // Hide loader only if authenticated (checkAuth redirects otherwise)
    const loader = document.getElementById('global-loader');
    if (loader && localStorage.getItem('teams_session')) {
        setTimeout(() => {
            loader.classList.add('hidden');
        }, 1500); // 1.5 seconds loading simulation
    }
});