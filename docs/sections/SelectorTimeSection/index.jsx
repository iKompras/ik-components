import React, { useState } from "react";
import { Icon } from "semantic-ui-react";
import { SelectorTime } from "../../../src/index.js";
import SectionHeader from "../../components/SectionHeader";
import CodeBlock from "../../components/CodeBlock";
import PropsTable from "../../components/PropsTable";
import { COMPONENT_PROPS, CODE_SNIPPETS } from "../../staticData";
import styles from "./styles.module.css";

const SelectorTimeSection = () => {
	const [type, setType] = useState("datetime");
	const [playgroundValue, setPlaygroundValue] = useState("");
	const [size, setSize] = useState("medium");
	const [use12Hours, setUse12Hours] = useState(false);
	const [rounded, setRounded] = useState(false);
	const [disabled, setDisabled] = useState(false);
	const [error, setError] = useState(false);

	const [dateOnly, setDateOnly] = useState("2026-12-02");
	const [timeOnly, setTimeOnly] = useState("14:30");
	const [dateTimeVal, setDateTimeVal] = useState("2026-12-02T09:00");
	const [startHour, setStartHour] = useState("12:30");
	const [endHour, setEndHour] = useState("");
	const [rangeUse12Hours, setRangeUse12Hours] = useState(true);
	const [rangeHideDisabled, setRangeHideDisabled] = useState(true);

	const handleTypeChange = (nextType) => {
		setType(nextType);
		setPlaygroundValue("");
	};

	return (
		<div className={styles.container}>
			<SectionHeader
				title="SelectorTime"
				description="Selector personalizado de fecha, hora o fecha y hora combinados. Reemplaza los inputs HTML nativos (type='date', 'time', 'datetime-local') con una interfaz controlada no editable por teclado libre, calendario interactivo, columnas de hora/minuto y compatibilidad total con formularios ik-components."
			/>

			<div className={styles.section}>
				<h3 className={styles.title}>
					<Icon name="sliders horizontal" /> Playground Interactivo
				</h3>

				<div className={styles.playgroundCard}>
					<div className={styles.previewStage}>
						<div className={styles.previewWrapper}>
							<SelectorTime
								type={type}
								name="playground"
								label="Selecciona fecha / hora"
								info="Haz clic en el campo para abrir el selector."
								required
								value={playgroundValue}
								size={size}
								use12Hours={use12Hours}
								rounded={rounded}
								disabled={disabled}
								error={error ? "Campo requerido o inválido" : false}
								onChange={(e, { value }) => {
									setPlaygroundValue(value);
								}}
							/>
							<div className={styles.valueBadge}>Valor emitido: {playgroundValue || '""'}</div>
						</div>
					</div>

					<div className={styles.controlsGrid}>
						<div className={styles.controlGroup}>
							<span className={styles.controlLabel}>Modo (type)</span>
							<div className={styles.btnGroup}>
								{[
									{ id: "date", label: "Fecha" },
									{ id: "time", label: "Hora" },
									{ id: "datetime", label: "Fecha y Hora" },
								].map((item) => {
									return (
										<button
											type="button"
											key={item.id}
											onClick={() => {
												handleTypeChange(item.id);
											}}
											className={`${styles.optionBtn} ${type === item.id ? styles.optionBtnActive : ""}`}>
											{item.label}
										</button>
									);
								})}
							</div>
						</div>

						<div className={styles.controlGroup}>
							<span className={styles.controlLabel}>Tamaño (size)</span>
							<div className={styles.btnGroup}>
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
							</div>
						</div>

						<div className={styles.controlGroup}>
							<span className={styles.controlLabel}>Formato de Hora</span>
							<div className={styles.btnGroup}>
								<button
									type="button"
									onClick={() => {
										setUse12Hours(false);
									}}
									className={`${styles.optionBtn} ${!use12Hours ? styles.optionBtnActive : ""}`}>
									24h
								</button>
								<button
									type="button"
									onClick={() => {
										setUse12Hours(true);
									}}
									className={`${styles.optionBtn} ${use12Hours ? styles.optionBtnActive : ""}`}>
									12h (AM/PM)
								</button>
							</div>
						</div>

						<div className={styles.controlGroup}>
							<span className={styles.controlLabel}>Opciones Visuales</span>
							<div className={styles.btnGroup}>
								<button
									type="button"
									onClick={() => {
										setRounded((prev) => {
											return !prev;
										});
									}}
									className={`${styles.optionBtn} ${rounded ? styles.optionBtnActive : ""}`}>
									Rounded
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
				</div>
			</div>

			<div className={styles.section}>
				<h3 className={styles.title}>
					<Icon name="th large" /> Los 3 Modos de Uso
				</h3>

				<div className={styles.casesGrid}>
					<div className={styles.caseCard}>
						<h4 className={styles.caseTitle}>1. Solo Fecha (type=&quot;date&quot;)</h4>
						<SelectorTime
							type="date"
							label="Fecha de vigencia"
							value={dateOnly}
							onChange={(e, { value }) => {
								setDateOnly(value);
							}}
						/>
						<div className={styles.valueBadge}>{dateOnly || "Sin selección"}</div>
					</div>

					<div className={styles.caseCard}>
						<h4 className={styles.caseTitle}>2. Solo Hora (type=&quot;time&quot;)</h4>
						<SelectorTime
							type="time"
							label="Límite de hora"
							value={timeOnly}
							minuteStep={5}
							onChange={(e, { value }) => {
								setTimeOnly(value);
							}}
						/>
						<div className={styles.valueBadge}>{timeOnly || "Sin selección"}</div>
					</div>

					<div className={styles.caseCard}>
						<h4 className={styles.caseTitle}>3. Fecha y Hora (type=&quot;datetime&quot;)</h4>
						<SelectorTime
							type="datetime"
							label="Programar envío"
							use12Hours
							minuteStep={15}
							value={dateTimeVal}
							onChange={(e, { value }) => {
								setDateTimeVal(value);
							}}
						/>
						<div className={styles.valueBadge}>{dateTimeVal || "Sin selección"}</div>
					</div>
				</div>
			</div>

			<div className={styles.section}>
				<h3 className={styles.title}>
					<Icon name="exchange" /> Rango Validado (Desde / Hasta con minTime y maxTime)
				</h3>

				<div className={styles.btnGroup}>
					<button
						type="button"
						onClick={() => {
							setRangeUse12Hours((prev) => {
								return !prev;
							});
						}}
						className={`${styles.optionBtn} ${rangeUse12Hours ? styles.optionBtnActive : ""}`}>
						{rangeUse12Hours ? "Formato 12h (AM/PM)" : "Formato 24h"}
					</button>
					<button
						type="button"
						onClick={() => {
							setRangeHideDisabled((prev) => {
								return !prev;
							});
						}}
						className={`${styles.optionBtn} ${rangeHideDisabled ? styles.optionBtnActive : ""}`}>
						{rangeHideDisabled ? "Ocultar horas inválidas" : "Deshabilitar horas inválidas"}
					</button>
				</div>

				<div className={styles.casesGrid}>
					<div className={styles.caseCard}>
						<h4 className={styles.caseTitle}>Hora Desde</h4>
						<SelectorTime
							type="time"
							label="Desde"
							value={startHour}
							use12Hours={rangeUse12Hours}
							hideDisabledOptions={rangeHideDisabled}
							maxTime={endHour || undefined}
							onChange={(e, { value }) => {
								setStartHour(value);
								if (endHour && value && endHour < value) {
									setEndHour(value);
								}
							}}
						/>
						<div className={styles.valueBadge}>startHour: {startHour || '""'}</div>
					</div>

					<div className={styles.caseCard}>
						<h4 className={styles.caseTitle}>Hora Hasta (bloquea horas anteriores)</h4>
						<SelectorTime
							type="time"
							label="Hasta"
							value={endHour}
							use12Hours={rangeUse12Hours}
							hideDisabledOptions={rangeHideDisabled}
							minTime={startHour || undefined}
							onChange={(e, { value }) => {
								setEndHour(value);
							}}
						/>
						<div className={styles.valueBadge}>endHour: {endHour || '""'}</div>
					</div>
				</div>
			</div>

			<div className={styles.section}>
				<h3 className={styles.title}>
					<Icon name="code" /> Código de Ejemplo
				</h3>
				<CodeBlock code={CODE_SNIPPETS.selectorTime} language="jsx" />
			</div>

			<div className={styles.section}>
				<h3 className={styles.title}>
					<Icon name="list alternate outline" /> Propiedades (Props)
				</h3>
				<PropsTable props={COMPONENT_PROPS.selectorTime} />
			</div>
		</div>
	);
};

export default SelectorTimeSection;
