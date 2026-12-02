import React, { useState, useMemo } from "react";
import PropTypes from "prop-types";
import moment from "moment";
import { Icon, Popup } from "semantic-ui-react";
import { MONTH_NAMES_ES, MONTH_SHORT_ES, WEEKDAYS_ES, buildCalendarDays, isDayDisabled } from "../SelectorTime/utils";
import styles from "./styles.module.css";

const parseDateStr = (val) => {
	if (!val) return null;
	if (moment.isMoment(val)) return val.isValid() ? val.clone().startOf("day") : null;
	const parsed = moment(val, ["YYYY-MM-DD", "DD/MM/YYYY", moment.ISO_8601], false);
	return parsed.isValid() ? parsed.startOf("day") : null;
};

const Calendar = ({
	dateFrom,
	dateTo,
	onChange,
	selectionMode = "range", // "range" | "single"
	numberOfMonths = 1,
	min,
	max,
	label,
	labelClassName = "",
	info,
	infoLabel,
	hint,
	tooltip,
	hintWide = false,
	popupPosition = "top center",
	required = false,
	error = false,
	disabled = false,
	fluid = false,
	size = "medium",
	showSummary = true,
	showFooter = true,
	className = "",
	style,
}) => {
	const isControlled = dateFrom !== undefined || dateTo !== undefined;
	const [internalRange, setInternalRange] = useState({ dateFrom: "", dateTo: "" });

	const activeFromStr = isControlled ? dateFrom || "" : internalRange.dateFrom;
	const activeToStr = isControlled ? dateTo || "" : internalRange.dateTo;

	const startMoment = useMemo(() => {
		return parseDateStr(activeFromStr);
	}, [activeFromStr]);

	const endMoment = useMemo(() => {
		return parseDateStr(activeToStr);
	}, [activeToStr]);

	const [viewDate, setViewDate] = useState(() => {
		return startMoment ? startMoment.clone() : moment().startOf("month");
	});
	const [calendarView, setCalendarView] = useState("days"); // "days" | "months" | "years"
	const [hoverDay, setHoverDay] = useState(null);

	const emitRange = (nextFromStr, nextToStr) => {
		const payload = { dateFrom: nextFromStr, dateTo: nextToStr };
		if (!isControlled) {
			setInternalRange(payload);
		}
		if (onChange) {
			onChange(payload);
		}
	};

	const handleDayClick = (dayMoment) => {
		if (disabled || isDayDisabled(dayMoment, min, max)) return;
		const clickedStr = dayMoment.format("YYYY-MM-DD");

		if (selectionMode === "single") {
			emitRange(clickedStr, clickedStr);
			return;
		}

		// Range mode:
		// If neither is set, or both are already set, start a new range
		if (!startMoment || (startMoment && endMoment)) {
			emitRange(clickedStr, "");
			setHoverDay(null);
			return;
		}

		// Only startMoment is set -> complete the range (swap if clicked before start)
		if (dayMoment.isBefore(startMoment, "day")) {
			emitRange(clickedStr, startMoment.format("YYYY-MM-DD"));
		} else {
			emitRange(startMoment.format("YYYY-MM-DD"), clickedStr);
		}
		setHoverDay(null);
	};

	const handleToday = () => {
		if (disabled) return;
		const todayM = moment().startOf("day");
		setViewDate(todayM.clone().startOf("month"));
		setCalendarView("days");
		if (!isDayDisabled(todayM, min, max)) {
			const todayStr = todayM.format("YYYY-MM-DD");
			emitRange(todayStr, todayStr);
		}
	};

	const handleClear = () => {
		if (disabled) return;
		setHoverDay(null);
		emitRange("", "");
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

	const yearRangeStart = Math.floor(viewDate.year() / 12) * 12;
	const yearsList = useMemo(() => {
		const arr = [];
		for (let i = 0; i < 12; i += 1) {
			arr.push(yearRangeStart + i);
		}
		return arr;
	}, [yearRangeStart]);

	const monthsCount = numberOfMonths === 2 ? 2 : 1;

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

	const hasError = Boolean(error && (typeof error === "object" ? error.content : error));
	const errorText = typeof error === "object" && error !== null ? error.content : typeof error === "string" ? error : null;

	const renderMonthPane = (offset) => {
		const paneMonth = viewDate.clone().add(offset, "month");
		const days = buildCalendarDays(paneMonth.year(), paneMonth.month());
		const isFirstPane = offset === 0;
		const isLastPane = offset === monthsCount - 1;

		// Compute preview range bounds when hovering after picking startMoment
		let previewStart = startMoment;
		let previewEnd = endMoment;
		const isHoveringRange = Boolean(selectionMode === "range" && startMoment && !endMoment && hoverDay);
		if (isHoveringRange) {
			if (hoverDay.isBefore(startMoment, "day")) {
				previewStart = hoverDay;
				previewEnd = startMoment;
			} else {
				previewStart = startMoment;
				previewEnd = hoverDay;
			}
		}

		return (
			<div key={offset} className={`${styles.monthPane} ${!isFirstPane ? styles.monthPaneSecond : ""}`}>
				<div className={styles.calendarHeader}>
					{isFirstPane ? (
						<button type="button" className={styles.navBtn} onClick={handlePrevNav} title="Anterior">
							<Icon name="chevron left" />
						</button>
					) : (
						<span className={styles.navSpacer} />
					)}

					<div className={styles.headerTitleGroup}>
						{isFirstPane && calendarView === "years" ? (
							<span className={styles.headerTitleBtn}>
								{yearRangeStart} - {yearRangeStart + 11}
							</span>
						) : (
							<>
								<button
									type="button"
									className={styles.headerTitleBtn}
									onClick={() => {
										if (isFirstPane) {
											setCalendarView((prev) => {
												return prev === "months" ? "days" : "months";
											});
										}
									}}>
									{MONTH_NAMES_ES[paneMonth.month()]}
								</button>
								<button
									type="button"
									className={styles.headerTitleBtn}
									onClick={() => {
										if (isFirstPane) {
											setCalendarView((prev) => {
												return prev === "years" ? "days" : "years";
											});
										}
									}}>
									{paneMonth.year()}
								</button>
							</>
						)}
					</div>

					{isLastPane ? (
						<button type="button" className={styles.navBtn} onClick={handleNextNav} title="Siguiente">
							<Icon name="chevron right" />
						</button>
					) : (
						<span className={styles.navSpacer} />
					)}
				</div>

				{isFirstPane && calendarView === "months" ? (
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
				) : isFirstPane && calendarView === "years" ? (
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
				) : (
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

						<div
							className={styles.daysGrid}
							onMouseLeave={() => {
								if (isHoveringRange) setHoverDay(null);
							}}>
							{days.map((item) => {
								const disabledDay = isDayDisabled(item.moment, min, max);
								const isStart = Boolean(previewStart && item.moment.isSame(previewStart, "day"));
								const isEnd = Boolean(previewEnd && item.moment.isSame(previewEnd, "day"));
								const isSingleSame = isStart && isEnd;
								const isBetween = Boolean(
									previewStart && previewEnd && item.moment.isAfter(previewStart, "day") && item.moment.isBefore(previewEnd, "day")
								);

								return (
									<button
										type="button"
										key={item.moment.format("YYYY-MM-DD")}
										disabled={disabledDay || disabled}
										onMouseEnter={() => {
											if (selectionMode === "range" && startMoment && !endMoment && !disabledDay) {
												setHoverDay(item.moment);
											}
										}}
										onClick={() => {
											handleDayClick(item.moment);
										}}
										className={[
											styles.dayCell,
											!item.isCurrentMonth ? styles.dayCellOutside : "",
											item.isToday ? styles.dayCellToday : "",
											isBetween ? (isHoveringRange ? styles.dayCellHoverRange : styles.dayCellInRange) : "",
											isStart ? styles.dayCellStart : "",
											isEnd ? styles.dayCellEnd : "",
											isSingleSame ? styles.dayCellSingleSelected : "",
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
			</div>
		);
	};

	const sizeClass = styles[`size_${size}`] || styles.size_medium;

	return (
		<div
			className={`${styles.container} ${monthsCount === 2 ? styles.containerTwoMonths : ""} ${
				fluid ? styles.fluid : ""
			} ${sizeClass} ${className}`.trim()}
			style={style}>
			{renderLabel()}

			<div
				className={[styles.calendarCard, hasError ? styles.calendarCardError : "", disabled ? styles.calendarCardDisabled : ""]
					.filter(Boolean)
					.join(" ")}>
				{showSummary && (
					<div className={styles.rangeSummary}>
						<div className={styles.rangeChips}>
							<span className={`${styles.rangeChip} ${startMoment ? styles.rangeChipActive : styles.rangeChipPlaceholder}`}>
								{startMoment ? startMoment.format("DD/MM/YYYY") : "Desde"}
							</span>
							{selectionMode === "range" && (
								<>
									<Icon name="arrow right" className={styles.rangeArrow} />
									<span className={`${styles.rangeChip} ${endMoment ? styles.rangeChipActive : styles.rangeChipPlaceholder}`}>
										{endMoment ? endMoment.format("DD/MM/YYYY") : "Hasta"}
									</span>
								</>
							)}
						</div>
					</div>
				)}

				<div className={styles.monthsWrapper}>
					{Array.from({ length: monthsCount }).map((_, idx) => {
						return renderMonthPane(idx);
					})}
				</div>

				{showFooter && (
					<div className={styles.calendarFooter}>
						<button type="button" className={styles.footerBtn} onClick={handleToday}>
							Hoy
						</button>
						{(activeFromStr || activeToStr) && (
							<button type="button" className={`${styles.footerBtn} ${styles.footerBtnClear}`} onClick={handleClear}>
								Limpiar
							</button>
						)}
					</div>
				)}
			</div>

			{errorText ? (
				<span className={styles.errorContent}>
					<Icon name="exclamation circle" className={styles.errorIcon} />
					<span>{errorText}</span>
				</span>
			) : null}
		</div>
	);
};

Calendar.propTypes = {
	dateFrom: PropTypes.string,
	dateTo: PropTypes.string,
	onChange: PropTypes.func,
	selectionMode: PropTypes.oneOf(["range", "single"]),
	numberOfMonths: PropTypes.oneOf([1, 2]),
	min: PropTypes.string,
	max: PropTypes.string,
	label: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	labelClassName: PropTypes.string,
	info: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	infoLabel: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	hint: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	tooltip: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	hintWide: PropTypes.bool,
	popupPosition: PropTypes.string,
	required: PropTypes.bool,
	error: PropTypes.oneOfType([PropTypes.bool, PropTypes.string, PropTypes.object]),
	disabled: PropTypes.bool,
	fluid: PropTypes.bool,
	size: PropTypes.oneOf(["small", "medium", "large"]),
	showSummary: PropTypes.bool,
	showFooter: PropTypes.bool,
	className: PropTypes.string,
	style: PropTypes.object,
};

export default Calendar;
