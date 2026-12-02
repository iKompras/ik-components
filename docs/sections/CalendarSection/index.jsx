import React, { useState } from "react";
import { Icon } from "semantic-ui-react";
import { Calendar } from "../../../src/index.js";
import SectionHeader from "../../components/SectionHeader";
import CodeBlock from "../../components/CodeBlock";
import PropsTable from "../../components/PropsTable";
import { COMPONENT_PROPS, CODE_SNIPPETS } from "../../staticData";
import styles from "./styles.module.css";

const CalendarSection = () => {
	const [range, setRange] = useState({ dateFrom: "", dateTo: "" });
	const [selectionMode, setSelectionMode] = useState("range");
	const [numberOfMonths, setNumberOfMonths] = useState(1);
	const [size, setSize] = useState("medium");
	const [showSummary, setShowSummary] = useState(true);
	const [showFooter, setShowFooter] = useState(true);
	const [disabled, setDisabled] = useState(false);
	const [error, setError] = useState(false);

	return (
		<div className={styles.container}>
			<SectionHeader
				title="Calendar"
				description="Calendario visual siempre abierto desde el inicio (inline) para seleccionar un rango de días (Desde / Hasta) o una fecha única directamente sobre la cuadrícula, con vista previa al pasar el cursor, navegación rápida por mes/año y soporte de 1 o 2 meses."
			/>

			<div className={styles.section}>
				<h3 className={styles.title}>
					<Icon name="sliders horizontal" /> Playground Interactivo
				</h3>

				<div className={styles.playgroundCard}>
					<div className={styles.previewStage}>
						<Calendar
							label="Selecciona un rango de fechas"
							info="Haz clic en el día inicial y luego en el día final."
							dateFrom={range.dateFrom}
							dateTo={range.dateTo}
							onChange={setRange}
							selectionMode={selectionMode}
							numberOfMonths={numberOfMonths}
							size={size}
							showSummary={showSummary}
							showFooter={showFooter}
							disabled={disabled}
							error={error ? "Debes seleccionar un rango válido" : false}
						/>
						<div className={styles.valueBadge}>
							dateFrom: {range.dateFrom || '""'} | dateTo: {range.dateTo || '""'}
						</div>
					</div>

					<div className={styles.controlsRow}>
						<button
							type="button"
							onClick={() => {
								setSelectionMode("range");
							}}
							className={`${styles.optionBtn} ${selectionMode === "range" ? styles.optionBtnActive : ""}`}>
							Rango (Desde - Hasta)
						</button>
						<button
							type="button"
							onClick={() => {
								setSelectionMode("single");
							}}
							className={`${styles.optionBtn} ${selectionMode === "single" ? styles.optionBtnActive : ""}`}>
							Día Único
						</button>
						<button
							type="button"
							onClick={() => {
								setNumberOfMonths(1);
							}}
							className={`${styles.optionBtn} ${numberOfMonths === 1 ? styles.optionBtnActive : ""}`}>
							1 Mes
						</button>
						<button
							type="button"
							onClick={() => {
								setNumberOfMonths(2);
							}}
							className={`${styles.optionBtn} ${numberOfMonths === 2 ? styles.optionBtnActive : ""}`}>
							2 Meses
						</button>
						{["small", "medium", "large"].map((s) => {
							return (
								<button
									type="button"
									key={s}
									onClick={() => {
										setSize(s);
									}}
									className={`${styles.optionBtn} ${size === s ? styles.optionBtnActive : ""}`}>
									{s}
								</button>
							);
						})}
						<button
							type="button"
							onClick={() => {
								setShowSummary((prev) => {
									return !prev;
								});
							}}
							className={`${styles.optionBtn} ${showSummary ? styles.optionBtnActive : ""}`}>
							Resumen Superior
						</button>
						<button
							type="button"
							onClick={() => {
								setShowFooter((prev) => {
									return !prev;
								});
							}}
							className={`${styles.optionBtn} ${showFooter ? styles.optionBtnActive : ""}`}>
							Footer (Hoy/Limpiar)
						</button>
						<button
							type="button"
							onClick={() => {
								setDisabled((prev) => {
									return !prev;
								});
							}}
							className={`${styles.optionBtn} ${disabled ? styles.optionBtnActive : ""}`}>
							Disabled
						</button>
						<button
							type="button"
							onClick={() => {
								setError((prev) => {
									return !prev;
								});
							}}
							className={`${styles.optionBtn} ${error ? styles.optionBtnActive : ""}`}>
							Error
						</button>
					</div>
				</div>
			</div>

			<div className={styles.section}>
				<h3 className={styles.title}>
					<Icon name="code" /> Código de Ejemplo
				</h3>
				<CodeBlock code={CODE_SNIPPETS.calendar} language="jsx" />
			</div>

			<div className={styles.section}>
				<h3 className={styles.title}>
					<Icon name="list alternate outline" /> Propiedades (Props)
				</h3>
				<PropsTable props={COMPONENT_PROPS.calendar} />
			</div>
		</div>
	);
};

export default CalendarSection;
