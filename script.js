// 09 Sep 2025
// jshint esversion: 6

let GdarkSW; // Global variable to refer to the light/dark switch element
let GdarkLightRules = []; // Global array variable to hold all instances of prefers-color-scheme rules in the CSS

// --- Translations (i18n) ---
const translations = {
	lt: {
		'menu': 'Meniu',
		'nav-home': 'Pagrindinis',
		'nav-about': 'Apie',
		'nav-gallery': 'Galerija',
		'nav-subscribe': 'Prenumerata',
		'nav-settings': 'Nustatymai',
		'settings-title': 'Nustatymai',
		'settings-theme': 'Tema:',
		'settings-light': 'Švieci',
		'settings-dark': 'Tamsi',
		'settings-color': 'Teksto spalva:',
		'settings-size': 'Teksto dydis:',
		'settings-small': 'Mažas',
		'settings-normal': 'Normalus',
		'settings-large': 'Didelis',
		'settings-xlarge': 'Labai didelis',
		'form-error-name': 'Prašome įvesti vardą',
		'form-error-email': 'Prašome įvesti teisingą el. paštą',
		'form-error-frequency': 'Prašome pasirinkti dažnumą',
		'form-error-checkbox': 'Prašome pažymėti bent vieną norimą turinį',
		'form-error-agreement': 'Prašome sutikti gauti pranešimus',
		'form-success': 'Duomenys sėkmingai įvesti!'
	},
	en: {
		'menu': 'Menu',
		'nav-home': 'Home',
		'nav-about': 'About',
		'nav-gallery': 'Gallery',
		'nav-subscribe': 'Subscribe',
		'nav-settings': 'Settings',
		'settings-title': 'Settings',
		'settings-theme': 'Theme:',
		'settings-light': 'Light',
		'settings-dark': 'Dark',
		'settings-color': 'Text Color:',
		'settings-size': 'Text Size:',
		'settings-small': 'Small',
		'settings-normal': 'Normal',
		'settings-large': 'Large',
		'settings-xlarge': 'Very Large',
		'form-error-name': 'Please enter your name',
		'form-error-email': 'Please enter a valid email',
		'form-error-frequency': 'Please select a frequency',
		'form-error-checkbox': 'Please select at least one content type',
		'form-error-agreement': 'Please agree to receive messages',
		'form-success': 'Data successfully submitted!'
	}
};

// Get current language from localStorage or default to 'lt'
let currentLang = localStorage.getItem('lang') || 'lt';

// Function to apply translations
function applyLanguage(lang) {
	try {
		const dict = translations[lang] || translations.lt;
		// Update all elements with data-i18n attribute
		document.querySelectorAll('[data-i18n]').forEach(el => {
			const key = el.getAttribute('data-i18n');
			if (key && dict[key]) {
				el.textContent = dict[key];
			}
		});
		// Update option elements with data-i18n-option attribute
		document.querySelectorAll('[data-i18n-option]').forEach(el => {
			const key = el.getAttribute('data-i18n-option');
			if (key && dict[key]) {
				el.textContent = dict[key];
			}
		});
	} catch (e) {}
}

document.addEventListener('DOMContentLoaded', function () {

	// Set language immediately on load
	applyLanguage(currentLang);
	
	// Update language button states
	function updateLangButtons(lang) {
		const ltBtn = document.getElementById('langLT');
		const engBtn = document.getElementById('langENG');
		if (ltBtn) {
			if (lang === 'lt') {
				ltBtn.classList.add('lang-active');
				ltBtn.classList.remove('lang-inactive');
			} else {
				ltBtn.classList.remove('lang-active');
				ltBtn.classList.add('lang-inactive');
			}
		}
		if (engBtn) {
			if (lang === 'en') {
				engBtn.classList.add('lang-active');
				engBtn.classList.remove('lang-inactive');
			} else {
				engBtn.classList.remove('lang-active');
				engBtn.classList.add('lang-inactive');
			}
		}
	}
	
	// Add event listeners to language switcher buttons
	try {
		const ltBtn = document.getElementById('langLT');
		const engBtn = document.getElementById('langENG');
		if (ltBtn) {
			ltBtn.addEventListener('click', function () {
				currentLang = 'lt';
				localStorage.setItem('lang', 'lt');
				applyLanguage('lt');
				updateLangButtons('lt');
			});
		}
		if (engBtn) {
			engBtn.addEventListener('click', function () {
				currentLang = 'en';
				localStorage.setItem('lang', 'en');
				applyLanguage('en');
				updateLangButtons('en');
			});
		}
	} catch (e) {}
	
	// Set initial language button states
	updateLangButtons(currentLang);

	// find all dark light media queries in the CSS
	findDarkLightRules();
	// collect all dark/light media rules
	GdarkLightRules = Array.from(findDarkLightRules());

	// Swap the prefers-color-scheme dark/light if already indicated by head code
	if (GoverridesDL) {swapPrefers();}

		// Event listeners
	try {
		// add an event listener to the toggle check-box which will detect user click
		// so that if the check-box is clicked, the code will be run to switch the theme
		GdarkSW = document.getElementById('Theme-switcher');		
		GdarkSW.addEventListener('click', function (e) { switchTheme(); }, false );

		// Add listeners to detect changes in system dark/light mode settings, and if so calls the SystemThemeChanged function
		window.matchMedia('(prefers-color-scheme: dark)').addEventListener("change", e => e.matches && SystemThemeChanged());
		window.matchMedia('(prefers-color-scheme: light)').addEventListener("change", e => e.matches && SystemThemeChanged() );

		// We have a button to reset the mode to the system setting rather than user override
		// This adds a listener to the button to detect a click and call the function resetTheme
		document.getElementById('ResetTheme').addEventListener('click', function () { resetTheme(); }, false );

	} catch (e) {
			// console.log(e + ' line: ' + e.lineNumber + ' File: ' + e.fileName);
	}

	// Set the initial state of the check-box
	setCheckBox();

	// Set the initial state of the reset button
	resetThemeButton();

	// --- Form validation and confirmation ---
	try {
		const prenForm = document.getElementById('prenumerata');
		if (prenForm) {
			// Clear previous errors on input
			const inputs = prenForm.querySelectorAll('input, select, textarea');
			inputs.forEach(input => {
				input.addEventListener('input', function () {
					this.classList.remove('field-error');
					const errMsg = this.parentElement.querySelector('.error-msg');
					if (errMsg) errMsg.remove();
				});
				input.addEventListener('change', function () {
					this.classList.remove('field-error');
					const errMsg = this.parentElement.querySelector('.error-msg');
					if (errMsg) errMsg.remove();
				});
			});

			prenForm.addEventListener('submit', function (e) {
				e.preventDefault();
				
				// Validation function
				function validateForm() {
					const dict = translations[currentLang] || translations.lt;
					let isValid = true;
					
					// Clear previous errors
					prenForm.querySelectorAll('.error-msg').forEach(el => el.remove());
					prenForm.querySelectorAll('.field-error').forEach(el => el.classList.remove('field-error'));
					
					// Validate name
					const vardas = prenForm.querySelector('#vardas');
					if (!vardas || !vardas.value.trim()) {
						if (vardas) vardas.classList.add('field-error');
						const errorDiv = document.createElement('div');
						errorDiv.className = 'error-msg';
						errorDiv.textContent = dict['form-error-name'];
						if (vardas) vardas.parentElement.appendChild(errorDiv);
						isValid = false;
					}
					
					// Validate email
					const email = prenForm.querySelector('#email');
					const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
					if (!email || !emailRegex.test(email.value)) {
						if (email) email.classList.add('field-error');
						const errorDiv = document.createElement('div');
						errorDiv.className = 'error-msg';
						errorDiv.textContent = dict['form-error-email'];
						if (email) email.parentElement.appendChild(errorDiv);
						isValid = false;
					}
					
					// Validate frequency
					const daznumas = prenForm.querySelector('#daznumas');
					if (!daznumas || !daznumas.value) {
						if (daznumas) daznumas.classList.add('field-error');
						const errorDiv = document.createElement('div');
						errorDiv.className = 'error-msg';
						errorDiv.textContent = dict['form-error-frequency'];
						if (daznumas) daznumas.parentElement.appendChild(errorDiv);
						isValid = false;
					}
					
					// Validate at least one checkbox
					const wants = ['naujienos','istorijos','kvietimai'];
					const anyChecked = wants.some(name => {
						const el = prenForm.querySelector('input[name="' + name + '"]');
						return el && el.checked;
					});
					if (!anyChecked) {
						const fieldset = prenForm.querySelector('#tipai-fieldset');
						if (fieldset) fieldset.classList.add('field-error');
						const errorDiv = document.createElement('div');
						errorDiv.className = 'error-msg';
						errorDiv.textContent = dict['form-error-checkbox'];
						if (fieldset) fieldset.appendChild(errorDiv);
						isValid = false;
					}
					
					// Validate agreement checkbox
					const sutikimas = prenForm.querySelector('#sutikimas');
					if (!sutikimas || !sutikimas.checked) {
						if (sutikimas) sutikimas.classList.add('field-error');
						const errorDiv = document.createElement('div');
						errorDiv.className = 'error-msg';
						errorDiv.textContent = dict['form-error-agreement'];
						if (sutikimas) sutikimas.parentElement.appendChild(errorDiv);
						isValid = false;
					}
					
					return isValid;
				}
				
				if (!validateForm()) {
					return;
				}
				
				// Collect form data
				const formData = new FormData(prenForm);
				const data = {
					vardas: formData.get('vardas') || '',
					email: formData.get('email') || '',
					daznumas: formData.get('daznumas') || '',
					naujienos: formData.get('naujienos') ? 'taip' : 'ne',
					istorijos: formData.get('istorijos') ? 'taip' : 'ne',
					kvietimai: formData.get('kvietimai') ? 'taip' : 'ne',
					sutikimas: formData.get('sutikimas') ? 'taip' : 'ne',
					pastaba: formData.get('pastaba') || ''
				};
				// Show confirmation modal with submitted data
				showConfirmationModal(data);
			});
		}
	} catch (e) {
		// ignore
	}

	// --- Settings: apply and persist client-side appearance preferences ---
	function applySettings() {
		try {
			const tema = localStorage.getItem('tema');
			if (tema === 'tamsi') {
				document.body.classList.add('dark-mode');
			} else {
				document.body.classList.remove('dark-mode');
			}
			const tekstoSpalva = localStorage.getItem('tekstoSpalva');
			if (tekstoSpalva) {
				document.documentElement.style.setProperty('--text-color', tekstoSpalva);
			}
			const tekstoDydis = localStorage.getItem('tekstoDydis');
			if (tekstoDydis) {
				document.documentElement.style.setProperty('--main-font-size', tekstoDydis);
			}
			// reflect current values into controls if present
			const temaSel = document.getElementById('temaSelect');
			if (temaSel) temaSel.value = tema || 'sviesi';
			const colorInput = document.getElementById('tekstoSpalva');
			if (colorInput) colorInput.value = tekstoSpalva || '#000000';
			const sizeSel = document.getElementById('tekstoDydis');
			if (sizeSel) sizeSel.value = tekstoDydis || '16px';
		} catch (e) {}
	}

	// attach listeners for settings controls if they exist
	try {
		const temaSel = document.getElementById('temaSelect');
		if (temaSel) temaSel.addEventListener('change', function (e) { localStorage.setItem('tema', e.target.value); applySettings(); });
		const colorInput = document.getElementById('tekstoSpalva');
		if (colorInput) colorInput.addEventListener('input', function (e) { localStorage.setItem('tekstoSpalva', e.target.value); applySettings(); });
		const sizeSel = document.getElementById('tekstoDydis');
		if (sizeSel) sizeSel.addEventListener('change', function (e) { localStorage.setItem('tekstoDydis', e.target.value); applySettings(); });
	} catch (e) {}

	// ensure settings are applied on load
	applySettings();

	// Confirmation modal helper functions
	function showConfirmationModal(data) {
		try {
			const modal = document.getElementById('confirmationModal');
			const content = document.getElementById('confirmationContent');
			const closeBtn = document.getElementById('confirmationClose');
			const overlay = document.getElementById('confirmationOverlay');
			if (!modal || !content) {
				// fallback to alert
				alert('Duomenys sėkmingai įvesti.');
				return;
			}
			let text = '';
			text += 'Vardas: ' + data.vardas + '\n';
			text += 'El. paštas: ' + data.email + '\n';
			text += 'Dažnumas: ' + data.daznumas + '\n';
			text += 'Naujienos: ' + data.naujienos + '\n';
			text += 'Istorijos: ' + data.istorijos + '\n';
			text += 'Kvietimai: ' + data.kvietimai + '\n';
			text += 'Sutikimas: ' + data.sutikimas + '\n';
			text += 'Pastaba: ' + data.pastaba + '\n';
			content.textContent = text;
			modal.classList.remove('hidden');
			// focus close button for accessibility
			if (closeBtn) closeBtn.focus();
			// close handler
			function closeHandler() {
				modal.classList.add('hidden');
				try { prenForm.reset(); } catch (e) {}
				removeListeners();
			}
			function escHandler(e) { if (e.key === 'Escape') closeHandler(); }
			function overlayHandler(e) { if (e.target === overlay) closeHandler(); }
			function removeListeners() {
				if (closeBtn) closeBtn.removeEventListener('click', closeHandler);
				document.removeEventListener('keydown', escHandler);
				if (overlay) overlay.removeEventListener('click', overlayHandler);
			}
			if (closeBtn) closeBtn.addEventListener('click', closeHandler);
			document.addEventListener('keydown', escHandler);
			if (overlay) overlay.addEventListener('click', overlayHandler);
		} catch (e) {}
	}

});
// End of document ready function

// ###############################################

// Function to set check-box
function setCheckBox(){
	try {

		// only cases where we are with dark display are if in system mode and prefers dark or when the user theme is dark
		// for these cases we set the check-box to unchecked, otherwise checked
		GdarkSW.checked = true;
		if (Gtheme === 'dark'){ GdarkSW.checked = false; }
		// if we get an error in retrieving matchMedia, defaults to system light mode
		if(Gtheme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches){
		 GdarkSW.checked = false;
		 
		}
	} catch (e) {
			// console.log(e + ' line: ' + e.lineNumber + ' File: ' + e.fileName);
	}
}

// Function to setup the reset button
function resetThemeButton() {
	if (Gtheme === 'system') {
		document.getElementById('ResetTheme').classList.add('grayed');
		document.getElementById('ResetTheme').classList.add('disabled');
	}
	else{
		document.getElementById('ResetTheme').classList.remove('grayed');
		document.getElementById('ResetTheme').classList.remove('disabled');
	}
}

// Function to reset the mode to the system default
function resetTheme() {
	try {
		// if current system pref is light and current Gtheme is dark, 
		// or if if current system pref is dark and current Gtheme is light, need to swap the prefs
		if ((window.matchMedia('(prefers-color-scheme: light)').matches && Gtheme === 'dark') ||
		(window.matchMedia('(prefers-color-scheme: dark)').matches && Gtheme === 'light')){
			swapPrefers();
		}
		document.documentElement.style.setProperty('--DarkLight', 'light dark');
	} catch (e) {
			// console.log(e + ' line: ' + e.lineNumber + ' File: ' + e.fileName);
	}
	
	// Now set Gtheme
	Gtheme = 'system';
	
	// reset the reset button
	resetThemeButton();
	
	// need to make check-box switch display correctly
	setCheckBox();
	
	localStorage.removeItem('LStheme');	
}	

// Function for if there is a system change
function SystemThemeChanged() {
	switch(Gtheme) {
		case 'system': // need to set check-box if page is in system mode rather than user mode
			 setCheckBox();
			break;
		case 'light':	 // if user pref is light and system pref has changed to light, need to swap the prefs
			if (window.matchMedia('(prefers-color-scheme: light)').matches) {
				swapPrefers();
			}
			break;
		case 'dark': 	// if user pref is dark and system pref has changed to dark, need to swap the prefs
			if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
				swapPrefers();
			}
			break;
	}
	// force page refresh, otherwise the correct mode may not be displayed
	location.reload();
}

// DARK & LIGHT THEME SWITCHER
function switchTheme(e) {
	try {
		// Get the current theme
		switch (Gtheme) {
			case 'system':
				// get system dark mode setting
				if (!window.matchMedia) {
				 // if matchMedia method is not supported, the default is light mode, so we switch to dark.
				 Gtheme = 'dark';
				} else {
				 if (window.matchMedia('(prefers-color-scheme: light)').matches) {
					// if the system is currently set to light, we override to make it dark
					Gtheme = 'dark';
					swapPrefers();
					document.documentElement.style.setProperty('--DarkLight', 'dark');
					localStorage.setItem('LStheme', 'dark');
				 } else {
					// If we are here, the system is currently set to dark, we override to make it light
					Gtheme = 'light';
					swapPrefers();
					document.documentElement.style.setProperty('--DarkLight', 'light');
					localStorage.setItem('LStheme', 'light');
				 }
				}
				break;
			case 'light': // change to dark if it is in light mode
				Gtheme = 'dark';
				swapPrefers();
				document.documentElement.style.setProperty('--DarkLight', 'dark');
				localStorage.setItem('LStheme', 'dark');
				break;
			case 'dark': // change to light if it is in dark mode
				Gtheme = 'light';
				swapPrefers();
				document.documentElement.style.setProperty('--DarkLight', 'light');
				localStorage.setItem('LStheme', 'light');
				break;
			default: // revert to original
				Gtheme = 'system';
				document.documentElement.style.setProperty('--DarkLight', 'light dark');
				if (GoverridesDL) {swapPrefers();}
		}
	} catch (e) {
			// console.log(e + ' line: ' + e.lineNumber + ' File: ' + e.fileName);
	}
	
	resetThemeButton();
}
	
// This swaps 'dark' and 'light' in every instance of prefers-color-scheme:
function swapPrefers() {
	try{
		for(const element of GdarkLightRules) {
			element.media.mediaText = element.media.mediaText.replace('dark', 'toLight*nWLo%Hy6U');
			element.media.mediaText = element.media.mediaText.replace('light', 'dark');
			element.media.mediaText = element.media.mediaText.replace('toLight*nWLo%Hy6U', 'light');
		}
		GoverridesDL = !GoverridesDL;
	} catch (e) {
			// console.log(e + ' line: ' + e.lineNumber + ' File: ' + e.fileName);
	}
}
	
// ##############################################
// Below is the code for finding all prefers-color-scheme rules in the CSS
// See https://stackoverflow.com/questions/40722882/css-native-variables-not-working-in-media-queries#answer-61715442
// which gives a very nice method that was used here.
function* visitCssRule(cssRule) {
	try{
		// visit imported stylesheet
		if (cssRule.type == cssRule.IMPORT_RULE) {
			yield* visitStyleSheet(cssRule.styleSheet);
		}
		// yield media rule
		if (cssRule.type == cssRule.MEDIA_RULE) {
			// See if it is a prefers-color-scheme rule, ignore all whitespace
			if (removeWhiteSpace(cssRule.media.mediaText) === '(prefers-color-scheme:dark)' || removeWhiteSpace(cssRule.media.mediaText) === '(prefers-color-scheme:light)' ){
				yield cssRule;
			}
		}
	} catch (e) {
			// console.log(e + ' line: ' + e.lineNumber + ' File: ' + e.fileName);
	}	
}

function* visitStyleSheet(styleSheet) {
	try {
		// visit every rule in the stylesheet
		let cssRules = styleSheet.cssRules;
		for (let i = 0, cssRule; cssRule = cssRules[i]; i++) {
			yield* visitCssRule(cssRule);
		}
	} catch (e) {
			// console.log(e + ' line: ' + e.lineNumber + ' File: ' + e.fileName);
	}
}

function* findDarkLightRules() {
	try{
		// visit all stylesheets
		let styleSheets = document.styleSheets;
		for (let i = 0, styleSheet; styleSheet = styleSheets[i]; i++) {
			yield* visitStyleSheet(styleSheet);
		}
	} catch (e) {
			// console.log(e + ' line: ' + e.lineNumber + ' File: ' + e.fileName);
	}
}

function removeWhiteSpace (myString) {
	return myString.replace(/\s/g, '');
}