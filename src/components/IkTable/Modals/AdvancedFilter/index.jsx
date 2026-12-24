import React, { useState, useMemo } from "react";
import { Button, Icon } from "semantic-ui-react";
import { isEmpty, pick, get, flatten } from "lodash";
import PropTypes from "prop-types";

// Components
import IkModal from "../../../IkModal";
import Dropdown from "../../../Dropdown";
import InputDateRange from "../../components/InputDateRange";

// utils
import { searchKeyFormatter } from "../../Utils/functions";

// Styles
import styles from "./styles.module.css";

const hasFilterValue = (val) => {
	if (typeof val === "boolean" || typeof val === "number") return true;
	return !isEmpty(val);
};

const AdvancedFilter = ({
	onClose,
	searchableItems = [],
	searchParams,
	setSearchParams,
	dataHandler,
	formData = {},
	setFormData,
	setIsClearButton,
	clearFilter,
	customSearchKeys = [],
}) => {
	const [fieldQuery, setFieldQuery] = useState("");

	const handleInput = (value, name) => {
		setFormData({
			...formData,
			[name]: value,
		});
	};

	const handleInputDate = (content, name) => {
		setFormData({
			...formData,
			[name]: content,
		});
	};

	const handleRemoveSingleFilter = (keyToRemove) => {
		const nextFormData = { ...formData };
		delete nextFormData[keyToRemove];
		setFormData(nextFormData);
	};

	const normalizedItems = useMemo(() => {
		const joinSearchableItems = [...searchableItems, ...customSearchKeys];
		const mapped = joinSearchableItems.map((item) => {
			if (get(item, "multipleColumns", false)) {
				return item.multipleColumns.map((column) => {
					const validKey = searchKeyFormatter(column.key);
					return { ...column, key: validKey };
				});
			}
			const validKey = searchKeyFormatter(item.key);
			return { ...item, key: validKey };
		});
		return flatten(mapped);
	}, [searchableItems, customSearchKeys]);

	const visibleItems = useMemo(() => {
		if (!fieldQuery.trim()) return normalizedItems;
		const q = fieldQuery.toLowerCase().trim();
		return normalizedItems.filter((item) => {
			const lbl = String(item.label || item.key || "").toLowerCase();
			return lbl.includes(q);
		});
	}, [normalizedItems, fieldQuery]);

	const activeFilters = useMemo(() => {
		return Object.entries(formData || {})
			.filter(([, val]) => {
				return hasFilterValue(val);
			})
			.map(([key, val]) => {
				const matched = normalizedItems.find((item) => {
					return item.key.split(",").join(".") === key;
				});
				let formattedVal = String(val);
				if (typeof val === "boolean") {
					formattedVal = val ? get(matched, "boolLabels.true", "Sí") : get(matched, "boolLabels.false", "No");
				} else if (typeof val === "object") {
					formattedVal = `${val.startDate || ""} - ${val.endDate || ""}`;
				}
				return {
					key,
					label: matched?.label || key,
					value: formattedVal,
				};
			});
	}, [formData, normalizedItems]);

	const onFilter = () => {
		let validFilter = false;
		let validFormData = {};

		Object.entries(formData || {}).forEach(([key, value]) => {
			if (hasFilterValue(value)) {
				validFilter = true;
				validFormData = { ...validFormData, [key]: value };
			}
		});

		if (validFilter) {
			const searchParamsClearKeys = pick(searchParams, ["rows", "orderKey", "orderDir"]);
			const params = { ...searchParamsClearKeys, page: 1, ...validFormData };
			setIsClearButton(true);
			setSearchParams(params);
			if (dataHandler) {
				dataHandler(params);
			}
			onClose();
		}
	};

	const inputGenerator = ({ key, label, format, boolLabels, filterOptions }) => {
		const validKey = key.split(",").join(".");
		const currentVal = get(formData, `${validKey}`, "");

		switch (format) {
			case "boolean":
			case "bool": {
				const trueLabel = get(boolLabels, "true", "Sí");
				const falseLabel = get(boolLabels, "false", "No");
				const boolOptions =
					Array.isArray(filterOptions) && filterOptions.length > 0
						? filterOptions
						: [
								{ key: "true", value: true, text: trueLabel },
								{ key: "false", value: false, text: falseLabel },
						  ];

				return (
					<div key={validKey} className={styles.fieldCard}>
						<label className={styles.fieldLabel}>{label}</label>
						<Dropdown
							placeholder="Seleccionar..."
							options={boolOptions}
							value={currentVal === "" || currentVal === undefined ? null : currentVal}
							search={false}
							clearable
							fluid
							size="large"
							onChange={(e, { value }) => {
								handleInput(value === null || value === undefined ? "" : value, validKey);
							}}
						/>
					</div>
				);
			}

			case "dateTime":
			case "date":
				return (
					<div key={validKey} className={styles.fieldCard}>
						<InputDateRange
							label={label}
							value={currentVal}
							className={styles.inputChannel}
							onChange={(e) => {
								handleInputDate(e, validKey);
							}}
						/>
					</div>
				);

			default:
				return (
					<div key={validKey} className={styles.fieldCard}>
						<label className={styles.fieldLabel} htmlFor={`adv-filter-${validKey}`}>
							{label}
						</label>
						<div className={styles.fieldInputWrap}>
							<Icon name="search" className={styles.fieldInputIcon} />
							<input
								id={`adv-filter-${validKey}`}
								type="text"
								className={styles.fieldInput}
								placeholder={`Filtrar por ${String(label || "").toLowerCase()}...`}
								value={currentVal}
								onChange={(e) => {
									handleInput(e.target.value, validKey);
								}}
								onKeyDown={(e) => {
									if (e.key === "Enter") {
										e.preventDefault();
										onFilter();
									}
								}}
							/>
							{!isEmpty(currentVal) && (
								<button
									type="button"
									className={styles.fieldInputClear}
									aria-label={`Limpiar ${label}`}
									onClick={() => {
										handleRemoveSingleFilter(validKey);
									}}>
									<Icon name="close" style={{ margin: 0, fontSize: "0.8em" }} />
								</button>
							)}
						</div>
					</div>
				);
		}
	};

	const footerButtons = [
		<Button
			key="clear-advanced-filter"
			type="button"
			className={styles.clearAllBtn}
			disabled={activeFilters.length === 0}
			onClick={() => {
				if (clearFilter) clearFilter();
			}}>
			<Icon name="eraser" />
			Limpiar todo
		</Button>,
	];

	return (
		<IkModal
			size="large"
			style={{ maxWidth: "900px" }}
			ignoreContent
			iconName="sliders horizontal"
			title="Filtro Avanzado"
			mode="Add"
			saveLabel="Aplicar filtros"
			cancelLabel="Cerrar"
			saveDisabled={activeFilters.length === 0}
			closeInside
			footerButtons={footerButtons}
			onClose={onClose}
			onSuccess={onFilter}>
			<div className={styles.wrapper}>
				{normalizedItems.length > 5 && (
					<div className={styles.toolbar}>
						<div className={styles.fieldSearchBox}>
							<Icon name="search" className={styles.fieldSearchIcon} />
							<input
								type="text"
								className={styles.fieldSearchInput}
								placeholder="Buscar campo..."
								value={fieldQuery}
								onChange={(e) => {
									setFieldQuery(e.target.value);
								}}
							/>
							{fieldQuery && (
								<button
									type="button"
									className={styles.fieldSearchClear}
									aria-label="Limpiar búsqueda de campo"
									onClick={() => {
										setFieldQuery("");
									}}>
									×
								</button>
							)}
						</div>
					</div>
				)}

				{visibleItems.length === 0 ? (
					<div className={styles.emptyFields}>
						<Icon name="search" size="large" />
						<span>No se encontraron campos que coincidan con &quot;{fieldQuery}&quot;</span>
					</div>
				) : (
					<div className={styles.fieldsGrid}>
						{visibleItems.map((item) => {
							return inputGenerator(item);
						})}
					</div>
				)}
			</div>
		</IkModal>
	);
};

AdvancedFilter.propTypes = {
	onClose: PropTypes.func,
	searchableItems: PropTypes.array,
	customSearchKeys: PropTypes.array,
	searchParams: PropTypes.object,
	formData: PropTypes.object,
	setFormData: PropTypes.func,
	setIsClearButton: PropTypes.func,
	setSearchParams: PropTypes.func,
	dataHandler: PropTypes.func,
	clearFilter: PropTypes.func,
};

export default AdvancedFilter;
