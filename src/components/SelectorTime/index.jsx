import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import PropTypes from "prop-types";
import moment from "moment";
import { Icon, Popup } from "semantic-ui-react";
import { isEmpty } from "lodash";
import {
	MONTH_NAMES_ES,
	MONTH_SHORT_ES,
	WEEKDAYS_ES,
	normalizePickerType,
	parseSelectorValue,
	parseTypedInput,
	parsePartialHour,
	formatSelectorValue,
	formatDisplayText,
	isDayDisabled,
	buildCalendarDays,
	padTwo,
	getMinutesList,
	getHoursList,
	to12HourParts,
	to24Hour,
	isTimeOutOfRange,
	isHourOutOfRange,
	isPeriodOutOfRange,
	clampTimeToBounds,
} from "./utils";
import styles from "./styles.module.css";

const SelectorTime = ({
	type = "date",
	name,
	id,
	fieldIndex,
	value,
	defaultValue,
	onChange,
	onClear,
	label,
	labelClassName = "",
	infoLabel,
	hint,
	info,
	tooltip,
	hintWide = false,
	popupPosition = "top center",
	placeholder,
	required = false,
	disabled = false,
	readOnly = false,
	watch = false,
	isWatch = false,
	mode,
	modalOption,
	rounded = false,
	fluid = true,
	size = "medium",
	hideClear = false,
	error,
	minDate,
	maxDate,
	minTime,
	maxTime,
	hideDisabledOptions = true,
	minuteStep = 1,
	use12Hours = false,
	displayFormat,
	valueFormat,
	popoverPlacement = "auto",
	className = "",
	style,
}) => {
	const pickerType = normalizePickerType(type);
	const isControlled = value !== undefined;
	const isBlocked = Boolean(
		disabled || watch || isWatch || readOnly || mode === "Watch" || mode === "watch" || modalOption === "Watch" || modalOption === "watch"
	);

	const [internalValue, setInternalValue] = useState(() => {
		return defaultValue !== undefined ? defaultValue : "";
	});

	const activeRawValue = isControlled ? value : internalValue;
	const activeMoment = useMemo(() => {
		return parseSelectorValue(activeRawValue, pickerType, valueFormat);
	}, [activeRawValue, pickerType, valueFormat]);

	const [isOpen, setIsOpen] = useState(false);
	const [calendarView, setCalendarView] = useState("days"); // "days" | "months" | "years"
	const [viewDate, setViewDate] = useState(() => {
		return activeMoment ? activeMoment.clone() : moment();
	});

	// Working time parts so user can adjust hour/minute smoothly
	const [draftMoment, setDraftMoment] = useState(() => {
		return activeMoment ? activeMoment.clone() : moment().startOf("minute");
	});

	const [alignRight, setAlignRight] = useState(false);
	const [flipTop, setFlipTop] = useState(false);
	const [isEditingText, setIsEditingText] = useState(false);
	const [previewHour24, setPreviewHour24] = useState(null);

	const containerRef = useRef(null);
	const inputRef = useRef(null);
	const popoverRef = useRef(null);
	const hourListRef = useRef(null);
	const minuteListRef = useRef(null);

	const displayText = activeMoment ? formatDisplayText(activeMoment, pickerType, displayFormat, use12Hours) : "";
	const [inputText, setInputText] = useState(displayText);

	useEffect(() => {
		if (!isEditingText) {
			setInputText(displayText);
		}
	}, [displayText, isEditingText]);

	useEffect(() => {
		if (activeMoment) {
			setViewDate(activeMoment.clone());
			setDraftMoment(activeMoment.clone());
		}
	}, [activeRawValue]);

	const updatePlacement = useCallback(() => {
		if (!containerRef.current || typeof window === "undefined") {
			return;
		}
		const rect = containerRef.current.getBoundingClientRect();
		const cardHeight = popoverRef.current?.offsetHeight || 340;
		const cardWidth = popoverRef.current?.offsetWidth || (pickerType === "datetime" ? 460 : 280);

		const spaceBelow = window.innerHeight - rect.bottom - 12;
		const spaceAbove = rect.top - 12;

		let shouldFlipTop = false;
		if (popoverPlacement === "top") {
			shouldFlipTop = !(spaceAbove < cardHeight && spaceBelow > spaceAbove);
		} else if (popoverPlacement === "bottom") {
			shouldFlipTop = false;
		} else {
			shouldFlipTop = spaceBelow < cardHeight && spaceAbove > spaceBelow;
		}
		setFlipTop(shouldFlipTop);

		const spaceRight = window.innerWidth - rect.left - 12;
		const spaceLeft = rect.right - 12;
		const shouldAlignRight = spaceRight < cardWidth && (spaceLeft >= cardWidth || spaceLeft > spaceRight);
		setAlignRight(shouldAlignRight);
	}, [popoverPlacement, pickerType]);

	useEffect(() => {
		if (!isOpen) return;
		updatePlacement();
		const rafId = requestAnimationFrame(() => {
			updatePlacement();
			// Scroll selected hour and minute into view
			[hourListRef.current, minuteListRef.current].forEach((listEl) => {
				if (!listEl) return;
				const selectedEl = listEl.querySelector(`[data-selected="true"]`);
				if (selectedEl) {
					listEl.scrollTop = Math.max(0, selectedEl.offsetTop - listEl.clientHeight / 2 + selectedEl.clientHeight / 2);
				}
			});
		});

		window.addEventListener("resize", updatePlacement);
		window.addEventListener("scroll", updatePlacement, true);
		return () => {
			cancelAnimationFrame(rafId);
			window.removeEventListener("resize", updatePlacement);
			window.removeEventListener("scroll", updatePlacement, true);
		};
	}, [isOpen, updatePlacement]);

	useEffect(() => {
		if (!isOpen) return;
		const handleOutside = (e) => {
			if (containerRef.current && !containerRef.current.contains(e.target)) {
				setIsOpen(false);
				setCalendarView("days");
			}
		};
		const handleEscape = (e) => {
			if (e.key === "Escape") {
				setIsOpen(false);
				setCalendarView("days");
			}
		};
		document.addEventListener("mousedown", handleOutside);
		document.addEventListener("keydown", handleEscape);
		return () => {
			document.removeEventListener("mousedown", handleOutside);
			document.removeEventListener("keydown", handleEscape);
		};
	}, [isOpen]);

	const emitChange = (nextMomentOrEmpty, syntheticEvent) => {
		const formatted = nextMomentOrEmpty ? formatSelectorValue(nextMomentOrEmpty, pickerType, valueFormat) : "";
		if (!isControlled) {
			setInternalValue(formatted);
		}
		if (onChange) {
			const data = { name, value: formatted };
			if (fieldIndex !== undefined) data.fieldIndex = fieldIndex;
			if (id !== undefined) data.id = id;
			onChange(syntheticEvent ? { ...syntheticEvent, target: data } : { target: data }, data);
		}
	};

	const handleToggleOpen = () => {
		if (isBlocked) return;
		setIsOpen((prev) => {
			const next = !prev;
			if (next) {
				setCalendarView("days");
				const base = activeMoment ? activeMoment.clone() : moment().startOf("minute");
				setViewDate(base.clone());
				setDraftMoment(base.clone());
			}
			return next;
		});
	};

	const handleClear = (e) => {
		e.stopPropagation();
		if (isBlocked) return;
		setIsEditingText(false);
		setPreviewHour24(null);
		setInputText("");
		emitChange(null, e);
		if (onClear) {
			onClear();
		}
	};

	const isValueAllowed = (candidateMoment) => {
		if (!candidateMoment || !candidateMoment.isValid()) return false;
		if (pickerType !== "time" && isDayDisabled(candidateMoment, minDate, maxDate)) return false;
		if (pickerType !== "date" && isTimeOutOfRange(candidateMoment.hour(), candidateMoment.minute(), minTime, maxTime)) {
			return false;
		}
		return true;
	};

	const scrollTimeSelectionIntoView = () => {
		requestAnimationFrame(() => {
			[hourListRef.current, minuteListRef.current].forEach((listEl) => {
				if (!listEl) return;
				const selectedEl = listEl.querySelector(`[data-selected="true"]`);
				if (selectedEl) {
					listEl.scrollTop = Math.max(0, selectedEl.offsetTop - listEl.clientHeight / 2 + selectedEl.clientHeight / 2);
				}
			});
		});
	};

	const handleInputChange = (e) => {
		if (isBlocked) return;
		const nextText = e.target.value;
		setIsEditingText(true);
		setInputText(nextText);

		if (!nextText.trim()) {
			setPreviewHour24(null);
			emitChange(null, e);
			return;
		}

		const parsed = parseTypedInput(nextText, pickerType, use12Hours, valueFormat);
		if (parsed && isValueAllowed(parsed)) {
			setPreviewHour24(null);
			setViewDate(parsed.clone());
			setDraftMoment(parsed.clone());
			emitChange(parsed, e);
			scrollTimeSelectionIntoView();
			return;
		}

		if (pickerType === "time") {
			const defaultPeriod = to12HourParts(clampTimeToBounds(draftMoment, minTime, maxTime).hour()).period;
			const partial = parsePartialHour(nextText, use12Hours, defaultPeriod);
			if (partial && !isHourOutOfRange(partial.hour24, minTime, maxTime)) {
				setPreviewHour24(partial.hour24);
				setDraftMoment((prev) => {
					return clampTimeToBounds(prev.clone().hour(partial.hour24), minTime, maxTime);
				});
				scrollTimeSelectionIntoView();
			} else {
				setPreviewHour24(null);
			}
		}
	};

	const handleInputBlur = (e) => {
		setIsEditingText(false);
		setPreviewHour24(null);
		const trimmed = inputText.trim();
		if (!trimmed) {
			if (activeMoment) {
				emitChange(null, e);
			}
			setInputText("");
			return;
		}
		const parsed = parseTypedInput(trimmed, pickerType, use12Hours, valueFormat, true);
		const clamped = parsed && pickerType === "time" ? clampTimeToBounds(parsed, minTime, maxTime) : parsed;
		if (clamped && isValueAllowed(clamped)) {
			setViewDate(clamped.clone());
			setDraftMoment(clamped.clone());
			emitChange(clamped, e);
			setInputText(formatDisplayText(clamped, pickerType, displayFormat, use12Hours));
		} else {
			setInputText(displayText);
		}
	};

	const handleSelectDay = (dayMoment, e) => {
		if (isDayDisabled(dayMoment, minDate, maxDate)) return;
		const baseTime = activeMoment || draftMoment;
		const next = dayMoment.clone().hour(baseTime.hour()).minute(baseTime.minute()).second(0);
		setDraftMoment(next);
		setViewDate(next.clone());
		emitChange(next, e);
		if (pickerType === "date") {
			setIsOpen(false);
		}
	};

	const handleSelectHour = (hourVal, e) => {
		const base = activeMoment ? activeMoment.clone() : draftMoment.clone();
		let nextHour24 = hourVal;
		if (use12Hours) {
			const { period } = to12HourParts(base.hour());
			nextHour24 = to24Hour(hourVal, period);
		}
		if (isHourOutOfRange(nextHour24, minTime, maxTime)) return;
		const next = clampTimeToBounds(base.hour(nextHour24).second(0), minTime, maxTime);
		setDraftMoment(next);
		emitChange(next, e);
	};

	const handleSelectMinute = (minuteVal, e) => {
		const base = activeMoment ? activeMoment.clone() : draftMoment.clone();
		if (isTimeOutOfRange(base.hour(), minuteVal, minTime, maxTime)) return;
		const next = base.minute(minuteVal).second(0);
		setDraftMoment(next);
		emitChange(next, e);
	};

	const handleSelectPeriod = (period, e) => {
		if (isPeriodOutOfRange(period, minTime, maxTime)) return;
		const base = activeMoment ? activeMoment.clone() : draftMoment.clone();
		const { hour12 } = to12HourParts(base.hour());
		const nextHour24 = to24Hour(hour12, period);
		const next = clampTimeToBounds(base.hour(nextHour24).second(0), minTime, maxTime);
		setDraftMoment(next);
		emitChange(next, e);
	};

	const handleQuickNow = (e) => {
		const now = moment().startOf("minute");
		if (pickerType !== "time" && isDayDisabled(now, minDate, maxDate)) {
			return;
		}
		const clamped = pickerType !== "date" ? clampTimeToBounds(now, minTime, maxTime) : now;
		setViewDate(clamped.clone());
		setDraftMoment(clamped.clone());
		emitChange(clamped, e);
		if (pickerType === "date") {
			setIsOpen(false);
		}
	};

	const handlePrevNav = () => {
		if (calendarView === "years") {
			setViewDate((prev) => {
				return prev.clone().subtract(12, "years");
			});
		} else if (calendarView === "months") {
			setViewDate((prev) => {
				return prev.clone().subtract(1, "year");
			});
		} else {
			setViewDate((prev) => {
				return prev.clone().subtract(1, "month");
			});
		}
	};

	const handleNextNav = () => {
		if (calendarView === "years") {
			setViewDate((prev) => {
				return prev.clone().add(12, "years");
			});
		} else if (calendarView === "months") {
			setViewDate((prev) => {
				return prev.clone().add(1, "year");
			});
		} else {
			setViewDate((prev) => {
				return prev.clone().add(1, "month");
			});
		}
	};

	const renderLabel = () => {
		if (!label) return null;
		if (React.isValidElement(label)) return label;
		const infoText = infoLabel || hint || info || tooltip;
		return (
			<span className={`${styles.labelRoot} ${labelClassName}`.trim()}>
				<span className={styles.labelText}>{label}</span>
				{required ? <span className={styles.labelRequired}> *</span> : null}
				{infoText ? (
					<Popup
						wide={hintWide ? "very" : true}
						hoverable={hintWide}
						position={popupPosition}
						content={infoText}
						trigger={<Icon name="info circle" className={styles.infoIcon} />}
					/>
				) : null}
			</span>
		);
	};

	const showClear = !hideClear && Boolean(inputText || displayText) && !isBlocked;
	const hasError = Boolean(error && (typeof error === "object" ? error.content : error));
	const errorText = typeof error === "object" && error !== null ? error.content : typeof error === "string" ? error : null;

	const defaultPlaceholder =
		pickerType === "time"
			? use12Hours
				? "hh:mm AM/PM"
				: "HH:mm"
			: pickerType === "datetime"
			? use12Hours
				? "DD/MM/AAAA hh:mm AM/PM"
				: "DD/MM/AAAA HH:mm"
			: "DD/MM/AAAA";
	const resolvedPlaceholder = placeholder !== undefined ? placeholder : defaultPlaceholder;
	const triggerIconName = pickerType === "time" ? "clock outline" : "calendar alternate outline";

	const calendarDays = useMemo(() => {
		return buildCalendarDays(viewDate.year(), viewDate.month());
	}, [viewDate]);

	const yearRangeStart = Math.floor(viewDate.year() / 12) * 12;
	const yearsList = useMemo(() => {
		const arr = [];
		for (let i = 0; i < 12; i += 1) {
			arr.push(yearRangeStart + i);
		}
		return arr;
	}, [yearRangeStart]);

	const hoursList = useMemo(() => {
		return getHoursList(use12Hours);
	}, [use12Hours]);

	const minutesList = useMemo(() => {
		return getMinutesList(minuteStep);
	}, [minuteStep]);

	const currentTimeRef =
		previewHour24 !== null
			? clampTimeToBounds(draftMoment.clone().hour(previewHour24), minTime, maxTime)
			: activeMoment || clampTimeToBounds(draftMoment, minTime, maxTime);
	const currentHour24 = currentTimeRef.hour();
	const currentMinute = currentTimeRef.minute();
	const { hour12: currentHour12, period: currentPeriod } = to12HourParts(currentHour24);
	const hasHourSelection = Boolean(activeMoment) || previewHour24 !== null;

	const visibleHours = useMemo(() => {
		if (!hideDisabledOptions) return hoursList;
		return hoursList.filter((h) => {
			const h24 = use12Hours ? to24Hour(h, currentPeriod) : h;
			return !isHourOutOfRange(h24, minTime, maxTime);
		});
	}, [hoursList, hideDisabledOptions, use12Hours, currentPeriod, minTime, maxTime]);

	const visibleMinutes = useMemo(() => {
		if (!hideDisabledOptions) return minutesList;
		return minutesList.filter((m) => {
			return !isTimeOutOfRange(currentHour24, m, minTime, maxTime);
		});
	}, [minutesList, hideDisabledOptions, currentHour24, minTime, maxTime]);

	const visiblePeriods = useMemo(() => {
		const periods = ["AM", "PM"];
		if (!hideDisabledOptions) return periods;
		return periods.filter((p) => {
			return !isPeriodOutOfRange(p, minTime, maxTime);
		});
	}, [hideDisabledOptions, minTime, maxTime]);

	const showCalendar = pickerType === "date" || pickerType === "datetime";
	const showTime = pickerType === "time" || pickerType === "datetime";

	const sizeClass = styles[`size_${size}`] || styles.size_medium;

	return (
		<div ref={containerRef} className={`${styles.container} ${fluid ? styles.fluid : ""} ${sizeClass} ${className}`.trim()} style={style}>
			{renderLabel()}

			<div
				className={[
					styles.trigger,
					rounded ? styles.triggerRounded : "",
					isOpen ? styles.triggerFocused : "",
					hasError ? styles.triggerError : "",
					isBlocked ? styles.triggerBlocked : "",
				]
					.filter(Boolean)
					.join(" ")}>
				<Icon name={triggerIconName} className={styles.triggerIcon} />
				<input
					ref={inputRef}
					type="text"
					name={name}
					value={inputText}
					disabled={isBlocked}
					placeholder={resolvedPlaceholder}
					autoComplete="off"
					onClick={() => {
						if (!isBlocked && !isOpen) {
							handleToggleOpen();
						}
					}}
					onFocus={() => {
						if (isBlocked) return;
						if (!isOpen) {
							handleToggleOpen();
						}
					}}
					onChange={handleInputChange}
					onBlur={handleInputBlur}
					onKeyDown={(e) => {
						if (e.key === "Enter") {
							e.preventDefault();
							handleInputBlur(e);
							setIsOpen(false);
						} else if (e.key === "Escape") {
							setIsOpen(false);
							setCalendarView("days");
						}
					}}
					className={styles.triggerInput}
				/>
				{showClear && (
					<button type="button" className={styles.clearBtn} onClick={handleClear} tabIndex={-1} title="Limpiar" aria-label="Limpiar">
						<Icon name="cancel" />
					</button>
				)}
				{!isBlocked && (
					<button
						type="button"
						className={styles.caretBtn}
						tabIndex={-1}
						aria-label="Abrir selector"
						onClick={(e) => {
							e.stopPropagation();
							handleToggleOpen();
						}}>
						<Icon name="chevron down" className={`${styles.caretIcon} ${isOpen ? styles.caretIconOpen : ""}`} />
					</button>
				)}
			</div>

			{errorText ? (
				<span className={styles.errorContent}>
					<Icon name="exclamation circle" className={styles.errorIcon} />
					<span>{errorText}</span>
				</span>
			) : null}

			{isOpen && !isBlocked && (
				<div
					ref={popoverRef}
					role="dialog"
					aria-label="Selector de fecha y hora"
					className={[styles.popover, flipTop ? styles.popoverTop : "", alignRight ? styles.popoverAlignRight : ""]
						.filter(Boolean)
						.join(" ")}>
					<div className={`${styles.popoverBody} ${pickerType === "datetime" ? styles.popoverBodyDatetime : ""}`}>
						{showCalendar && (
							<div className={styles.calendarSection}>
								<div className={styles.calendarHeader}>
									<button type="button" className={styles.navBtn} onClick={handlePrevNav} title="Anterior">
										<Icon name="chevron left" />
									</button>

									<div className={styles.headerTitleGroup}>
										{calendarView !== "years" ? (
											<>
												<button
													type="button"
													className={styles.headerTitleBtn}
													onClick={() => {
														setCalendarView((prev) => {
															return prev === "months" ? "days" : "months";
														});
													}}>
													{MONTH_NAMES_ES[viewDate.month()]}
												</button>
												<button
													type="button"
													className={styles.headerTitleBtn}
													onClick={() => {
														setCalendarView((prev) => {
															return prev === "years" ? "days" : "years";
														});
													}}>
													{viewDate.year()}
												</button>
											</>
										) : (
											<span className={styles.headerTitleBtn}>
												{yearRangeStart} - {yearRangeStart + 11}
											</span>
										)}
									</div>

									<button type="button" className={styles.navBtn} onClick={handleNextNav} title="Siguiente">
										<Icon name="chevron right" />
									</button>
								</div>

								{calendarView === "days" && (
									<>
										<div className={styles.weekdaysRow}>
											{WEEKDAYS_ES.map((dayName) => {
												return (
													<div key={dayName} className={styles.weekdayCell}>
														{dayName}
													</div>
												);
											})}
										</div>

										<div className={styles.daysGrid}>
											{calendarDays.map((item) => {
												const isSelected = activeMoment ? item.moment.isSame(activeMoment, "day") : false;
												const disabledDay = isDayDisabled(item.moment, minDate, maxDate);
												return (
													<button
														type="button"
														key={item.moment.format("YYYY-MM-DD")}
														disabled={disabledDay}
														onClick={(e) => {
															return handleSelectDay(item.moment, e);
														}}
														className={[
															styles.dayCell,
															!item.isCurrentMonth ? styles.dayCellOutside : "",
															item.isToday ? styles.dayCellToday : "",
															isSelected ? styles.dayCellSelected : "",
														]
															.filter(Boolean)
															.join(" ")}>
														{item.day}
													</button>
												);
											})}
										</div>
									</>
								)}

								{calendarView === "months" && (
									<div className={styles.monthsGrid}>
										{MONTH_SHORT_ES.map((mName, idx) => {
											const isActive = viewDate.month() === idx;
											return (
												<button
													type="button"
													key={mName}
													onClick={() => {
														setViewDate((prev) => {
															return prev.clone().month(idx);
														});
														setCalendarView("days");
													}}
													className={`${styles.gridOptionBtn} ${isActive ? styles.gridOptionBtnActive : ""}`}>
													{mName}
												</button>
											);
										})}
									</div>
								)}

								{calendarView === "years" && (
									<div className={styles.yearsGrid}>
										{yearsList.map((yr) => {
											const isActive = viewDate.year() === yr;
											return (
												<button
													type="button"
													key={yr}
													onClick={() => {
														setViewDate((prev) => {
															return prev.clone().year(yr);
														});
														setCalendarView("months");
													}}
													className={`${styles.gridOptionBtn} ${isActive ? styles.gridOptionBtnActive : ""}`}>
													{yr}
												</button>
											);
										})}
									</div>
								)}
							</div>
						)}

						{showTime && (
							<div
								className={[styles.timeSection, showCalendar ? styles.timeSectionWithCalendar : "", use12Hours ? styles.timeSection12h : ""]
									.filter(Boolean)
									.join(" ")}>
								<div className={styles.timeHeader}>
									<Icon name="clock outline" />
									<span>Hora</span>
								</div>

								<div className={styles.timeColumns}>
									<div className={styles.timeColumn}>
										<div className={styles.timeColLabel}>Hr</div>
										<div ref={hourListRef} className={styles.timeScrollList}>
											{visibleHours.map((h) => {
												const h24 = use12Hours ? to24Hour(h, currentPeriod) : h;
												const disabledHour = isHourOutOfRange(h24, minTime, maxTime);
												const isSelected = hasHourSelection && (use12Hours ? currentHour12 === h : currentHour24 === h);
												return (
													<button
														type="button"
														key={h}
														disabled={disabledHour}
														data-selected={isSelected ? "true" : "false"}
														onClick={(e) => {
															return handleSelectHour(h, e);
														}}
														className={`${styles.timeOption} ${isSelected ? styles.timeOptionSelected : ""}`}>
														{padTwo(h)}
													</button>
												);
											})}
										</div>
									</div>

									<div className={styles.timeColumn}>
										<div className={styles.timeColLabel}>Min</div>
										<div ref={minuteListRef} className={styles.timeScrollList}>
											{visibleMinutes.map((m) => {
												const disabledMin = isTimeOutOfRange(currentHour24, m, minTime, maxTime);
												const isSelected = Boolean(activeMoment) && currentMinute === m;
												return (
													<button
														type="button"
														key={m}
														disabled={disabledMin}
														data-selected={isSelected ? "true" : "false"}
														onClick={(e) => {
															return handleSelectMinute(m, e);
														}}
														className={`${styles.timeOption} ${isSelected ? styles.timeOptionSelected : ""}`}>
														{padTwo(m)}
													</button>
												);
											})}
										</div>
									</div>

									{use12Hours && (
										<div className={styles.periodColumn}>
											<div className={styles.timeColLabel}>AM/PM</div>
											<div className={styles.periodButtons}>
												{visiblePeriods.map((period) => {
													const disabledPeriod = isPeriodOutOfRange(period, minTime, maxTime);
													const isSelected = Boolean(activeMoment) && currentPeriod === period;
													return (
														<button
															type="button"
															key={period}
															disabled={disabledPeriod}
															onClick={(e) => {
																return handleSelectPeriod(period, e);
															}}
															className={`${styles.timeOption} ${isSelected ? styles.timeOptionSelected : ""}`}>
															{period}
														</button>
													);
												})}
											</div>
										</div>
									)}
								</div>
							</div>
						)}
					</div>

					<div className={styles.popoverFooter}>
						<button type="button" className={styles.footerQuickBtn} onClick={handleQuickNow}>
							{pickerType === "date" ? "Hoy" : "Ahora"}
						</button>

						<div className={styles.footerActionsRight}>
							{!hideClear && !isEmpty(displayText) && (
								<button type="button" className={styles.footerQuickBtn} onClick={handleClear}>
									Limpiar
								</button>
							)}
							{showTime && (
								<button
									type="button"
									className={styles.footerConfirmBtn}
									onClick={(e) => {
										if (!activeMoment) {
											emitChange(draftMoment, e);
										}
										setIsOpen(false);
									}}>
									Aceptar
								</button>
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

SelectorTime.propTypes = {
	type: PropTypes.oneOf(["date", "time", "datetime", "datetime-local"]),
	name: PropTypes.string,
	id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
	fieldIndex: PropTypes.number,
	value: PropTypes.oneOfType([PropTypes.string, PropTypes.object, PropTypes.instanceOf(Date)]),
	defaultValue: PropTypes.oneOfType([PropTypes.string, PropTypes.object, PropTypes.instanceOf(Date)]),
	onChange: PropTypes.func,
	onClear: PropTypes.func,
	label: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	labelClassName: PropTypes.string,
	infoLabel: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	hint: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	info: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	tooltip: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	hintWide: PropTypes.bool,
	popupPosition: PropTypes.string,
	placeholder: PropTypes.string,
	required: PropTypes.bool,
	disabled: PropTypes.bool,
	readOnly: PropTypes.bool,
	watch: PropTypes.bool,
	isWatch: PropTypes.bool,
	mode: PropTypes.string,
	modalOption: PropTypes.string,
	rounded: PropTypes.bool,
	fluid: PropTypes.bool,
	size: PropTypes.oneOf(["small", "medium", "large"]),
	hideClear: PropTypes.bool,
	error: PropTypes.oneOfType([PropTypes.bool, PropTypes.string, PropTypes.object]),
	minDate: PropTypes.oneOfType([PropTypes.string, PropTypes.object, PropTypes.instanceOf(Date)]),
	maxDate: PropTypes.oneOfType([PropTypes.string, PropTypes.object, PropTypes.instanceOf(Date)]),
	minTime: PropTypes.oneOfType([PropTypes.string, PropTypes.object, PropTypes.instanceOf(Date)]),
	maxTime: PropTypes.oneOfType([PropTypes.string, PropTypes.object, PropTypes.instanceOf(Date)]),
	hideDisabledOptions: PropTypes.bool,
	minuteStep: PropTypes.number,
	use12Hours: PropTypes.bool,
	displayFormat: PropTypes.string,
	valueFormat: PropTypes.string,
	popoverPlacement: PropTypes.oneOf(["auto", "top", "bottom"]),
	className: PropTypes.string,
	style: PropTypes.object,
};

export default SelectorTime;
