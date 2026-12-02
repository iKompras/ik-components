import moment from "moment";

export const MONTH_NAMES_ES = [
	"Enero",
	"Febrero",
	"Marzo",
	"Abril",
	"Mayo",
	"Junio",
	"Julio",
	"Agosto",
	"Septiembre",
	"Octubre",
	"Noviembre",
	"Diciembre",
];

export const MONTH_SHORT_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export const WEEKDAYS_ES = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

export const normalizePickerType = (type) => {
	if (type === "time") return "time";
	if (type === "datetime" || type === "datetime-local") return "datetime";
	return "date";
};

export const getDefaultValueFormat = (pickerType) => {
	if (pickerType === "time") return "HH:mm";
	if (pickerType === "datetime") return "YYYY-MM-DDTHH:mm";
	return "YYYY-MM-DD";
};

export const getDefaultDisplayFormat = (pickerType, use12Hours = false) => {
	const timePart = use12Hours ? "hh:mm A" : "HH:mm";
	if (pickerType === "time") return timePart;
	if (pickerType === "datetime") return `DD/MM/YYYY ${timePart}`;
	return "DD/MM/YYYY";
};

export const parseSelectorValue = (rawValue, pickerType, valueFormat) => {
	if (rawValue === null || rawValue === undefined || rawValue === "") {
		return null;
	}
	if (moment.isMoment(rawValue)) {
		return rawValue.isValid() ? rawValue.clone() : null;
	}
	if (rawValue instanceof Date) {
		const m = moment(rawValue);
		return m.isValid() ? m : null;
	}
	const str = String(rawValue).trim();
	if (!str) return null;

	const formatsToTry = [];
	if (valueFormat) formatsToTry.push(valueFormat);
	if (pickerType === "time") {
		formatsToTry.push("HH:mm", "HH:mm:ss", "hh:mm A", "h:mm A");
	} else if (pickerType === "datetime") {
		formatsToTry.push("YYYY-MM-DDTHH:mm", "YYYY-MM-DDTHH:mm:ss", "YYYY-MM-DD HH:mm", "YYYY-MM-DD HH:mm:ss", "DD/MM/YYYY HH:mm");
	} else {
		formatsToTry.push("YYYY-MM-DD", "DD/MM/YYYY", moment.ISO_8601);
	}

	const strictParsed = moment(str, formatsToTry, true);
	if (strictParsed.isValid()) {
		return strictParsed;
	}

	const fallback = moment(str);
	return fallback.isValid() ? fallback : null;
};

export const parseTypedInput = (rawText, pickerType, use12Hours = false, valueFormat = "", allowPartialHour = false) => {
	if (!rawText || typeof rawText !== "string") return null;
	const str = rawText.trim();
	if (!str) return null;

	const formats = [];
	if (valueFormat) formats.push(valueFormat);

	if (pickerType === "time") {
		if (use12Hours) {
			formats.push(
				"hh:mm A",
				"h:mm A",
				"hh:mm a",
				"h:mm a",
				"hh:mmA",
				"h:mmA",
				"hh mm A",
				"h mm A",
				"hh mm a",
				"h mm a",
				"hh mmA",
				"h mmA",
				"HH:mm",
				"H:mm",
				"HH mm",
				"H mm"
			);
			if (allowPartialHour) {
				formats.push("hh A", "h A", "hh a", "h a", "hhA", "hA", "HH", "H");
			}
		} else {
			formats.push("HH:mm", "H:mm", "HH mm", "H mm", "HH:mm:ss", "hh:mm A", "h:mm A", "hh mm A", "h mm A");
			if (allowPartialHour) {
				formats.push("HH", "H");
			}
		}
	} else if (pickerType === "datetime") {
		if (use12Hours) {
			formats.push(
				"DD/MM/YYYY hh:mm A",
				"D/M/YYYY h:mm A",
				"DD/MM/YYYY h:mm A",
				"DD-MM-YYYY hh:mm A",
				"YYYY-MM-DD hh:mm A",
				"DD/MM/YYYY HH:mm",
				"YYYY-MM-DDTHH:mm",
				"YYYY-MM-DD HH:mm"
			);
		} else {
			formats.push(
				"DD/MM/YYYY HH:mm",
				"D/M/YYYY H:mm",
				"DD/MM/YYYY H:mm",
				"DD-MM-YYYY HH:mm",
				"YYYY-MM-DD HH:mm",
				"YYYY-MM-DDTHH:mm",
				"DD/MM/YYYY hh:mm A"
			);
		}
	} else {
		formats.push("DD/MM/YYYY", "D/M/YYYY", "DD-MM-YYYY", "D-M-YYYY", "YYYY-MM-DD", "YYYY/MM/DD");
	}

	const parsed = moment(str, formats, true);
	return parsed.isValid() ? parsed : null;
};

export const parsePartialHour = (rawText, use12Hours = false, defaultPeriod = "AM") => {
	if (!rawText || typeof rawText !== "string") return null;
	const match = rawText.trim().match(/^(\d{1,2})\s*:?\s*(am|pm)?$/i);
	if (!match) return null;
	const num = Number(match[1]);
	const periodMatch = match[2] ? match[2].toUpperCase() : null;

	if (use12Hours) {
		if (num < 1 || num > 12) return null;
		const period = periodMatch || defaultPeriod;
		return { hour24: to24Hour(num, period), hour12: num, period };
	}

	if (num < 0 || num > 23) return null;
	return { hour24: num, ...to12HourParts(num) };
};

export const formatSelectorValue = (momentObj, pickerType, valueFormat) => {
	if (!momentObj || !momentObj.isValid()) return "";
	const fmt = valueFormat || getDefaultValueFormat(pickerType);
	return momentObj.format(fmt);
};

export const formatDisplayText = (momentObj, pickerType, displayFormat, use12Hours) => {
	if (!momentObj || !momentObj.isValid()) return "";
	const fmt = displayFormat || getDefaultDisplayFormat(pickerType, use12Hours);
	return momentObj.format(fmt);
};

export const parseDateBound = (bound) => {
	if (!bound) return null;
	if (moment.isMoment(bound)) return bound.isValid() ? bound.clone().startOf("day") : null;
	const parsed = moment(bound, ["YYYY-MM-DD", "DD/MM/YYYY", moment.ISO_8601], false);
	return parsed.isValid() ? parsed.startOf("day") : null;
};

export const isDayDisabled = (dayMoment, minDate, maxDate) => {
	const minM = parseDateBound(minDate);
	const maxM = parseDateBound(maxDate);
	const target = dayMoment.clone().startOf("day");
	if (minM && target.isBefore(minM, "day")) return true;
	if (maxM && target.isAfter(maxM, "day")) return true;
	return false;
};

export const buildCalendarDays = (viewYear, viewMonth) => {
	const firstOfMonth = moment({ year: viewYear, month: viewMonth, day: 1 });
	// isoWeekday(): 1 (Monday) .. 7 (Sunday)
	const startOffset = firstOfMonth.isoWeekday() - 1;
	const gridStart = firstOfMonth.clone().subtract(startOffset, "days");
	const days = [];
	for (let i = 0; i < 42; i += 1) {
		const current = gridStart.clone().add(i, "days");
		days.push({
			moment: current,
			day: current.date(),
			month: current.month(),
			year: current.year(),
			isCurrentMonth: current.month() === viewMonth && current.year() === viewYear,
			isToday: current.isSame(moment(), "day"),
		});
	}
	return days;
};

export const padTwo = (num) => {
	return String(num).padStart(2, "0");
};

export const getMinutesList = (minuteStep = 1) => {
	const step = Math.max(1, Math.min(30, Number(minuteStep) || 1));
	const list = [];
	for (let m = 0; m < 60; m += step) {
		list.push(m);
	}
	return list;
};

export const getHoursList = (use12Hours = false) => {
	if (use12Hours) {
		return [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
	}
	const list = [];
	for (let h = 0; h < 24; h += 1) {
		list.push(h);
	}
	return list;
};

export const to12HourParts = (hour24) => {
	const period = hour24 >= 12 ? "PM" : "AM";
	const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
	return { hour12, period };
};

export const to24Hour = (hour12, period) => {
	if (period === "AM") {
		return hour12 === 12 ? 0 : hour12;
	}
	return hour12 === 12 ? 12 : hour12 + 12;
};

export const parseTimeBound = (bound) => {
	if (!bound) return null;
	if (moment.isMoment(bound)) {
		return bound.isValid() ? { hour: bound.hour(), minute: bound.minute(), totalMinutes: bound.hour() * 60 + bound.minute() } : null;
	}
	if (bound instanceof Date) {
		const m = moment(bound);
		return m.isValid() ? { hour: m.hour(), minute: m.minute(), totalMinutes: m.hour() * 60 + m.minute() } : null;
	}
	const str = String(bound).trim();
	if (!str) return null;
	const parsed = moment(
		str,
		["HH:mm", "H:mm", "HH:mm:ss", "hh:mm A", "h:mm A", "YYYY-MM-DDTHH:mm", "YYYY-MM-DD HH:mm", moment.ISO_8601],
		false
	);
	if (!parsed.isValid()) return null;
	return { hour: parsed.hour(), minute: parsed.minute(), totalMinutes: parsed.hour() * 60 + parsed.minute() };
};

export const isTimeOutOfRange = (hour24, minute, minTime, maxTime) => {
	const minB = parseTimeBound(minTime);
	const maxB = parseTimeBound(maxTime);
	const total = hour24 * 60 + minute;
	if (minB && total < minB.totalMinutes) return true;
	if (maxB && total > maxB.totalMinutes) return true;
	return false;
};

export const isHourOutOfRange = (hour24, minTime, maxTime) => {
	const minB = parseTimeBound(minTime);
	const maxB = parseTimeBound(maxTime);
	if (minB && hour24 * 60 + 59 < minB.totalMinutes) return true;
	if (maxB && hour24 * 60 > maxB.totalMinutes) return true;
	return false;
};

export const isPeriodOutOfRange = (period, minTime, maxTime) => {
	const minB = parseTimeBound(minTime);
	const maxB = parseTimeBound(maxTime);
	if (period === "AM" && minB && minB.totalMinutes >= 12 * 60) return true;
	if (period === "PM" && maxB && maxB.totalMinutes < 12 * 60) return true;
	return false;
};

export const clampTimeToBounds = (momentObj, minTime, maxTime) => {
	if (!momentObj || !momentObj.isValid()) return momentObj;
	const minB = parseTimeBound(minTime);
	const maxB = parseTimeBound(maxTime);
	const total = momentObj.hour() * 60 + momentObj.minute();
	if (minB && total < minB.totalMinutes) {
		return momentObj.clone().hour(minB.hour).minute(minB.minute).second(0);
	}
	if (maxB && total > maxB.totalMinutes) {
		return momentObj.clone().hour(maxB.hour).minute(maxB.minute).second(0);
	}
	return momentObj;
};
