const propertyNames = {
  model: "electronics_model",
  internalStorage: "cellphone_storage",
  color: "electronics_color",
  batteryHealth: "electronics_battery_health",
  condition: "electronics_condition"
};

function propertyValue(item, name) {
  const property = (item.properties || []).find((entry) => entry?.name === name);
  return property?.value ?? null;
}

function isoOrNull(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function stateOrNull(value) {
  const state = typeof value === "string" ? value.trim().toUpperCase() : "";
  return /^[A-Z]{2}$/.test(state) ? state : null;
}

function urlOrThrow(value, position) {
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol)) throw new Error("protocol");
    return url.toString();
  } catch {
    throw new Error(`Anúncio na posição ${position} possui URL inválida.`);
  }
}

export function normalizePlpResponse(payload, { runId, observedAt, expectedUrl }) {
  const data = payload?.data;
  if (!data || !Array.isArray(data.items)) {
    throw new Error("GeckoAPI não retornou uma lista PLP válida.");
  }

  if (data.sort !== "date") {
    throw new Error(`Ordenação inesperada: ${data.sort || "ausente"}. Esperado: date.`);
  }

  if (!String(data.requestUrl || "").includes("opst=2")) {
    throw new Error("A URL efetivamente consultada não confirma o filtro de Entrega (opst=2).");
  }

  if (data.items.length === 0) {
    return { data, rows: [], deliveryTrue: 0 };
  }

  const deliveryTrue = data.items.filter((item) => item.olxDeliveryEnabled === true).length;
  if (deliveryTrue !== data.items.length) {
    throw new Error(`Filtro de Entrega inconsistente: ${deliveryTrue}/${data.items.length} anúncios habilitados.`);
  }

  const rows = data.items.map((item, index) => {
    const title = typeof item.title === "string" ? item.title.trim() : "";
    if (!title) throw new Error(`Anúncio na posição ${index + 1} não possui título.`);

    return {
      run_id: runId,
      listing_url: urlOrThrow(item.url, index + 1),
      title,
      price: Number.isFinite(item.price) ? item.price : null,
      model: propertyValue(item, propertyNames.model),
      internal_storage: propertyValue(item, propertyNames.internalStorage),
      color: propertyValue(item, propertyNames.color),
      battery_health: propertyValue(item, propertyNames.batteryHealth),
      condition: item.condition || propertyValue(item, propertyNames.condition),
      description: null,
      published_at: isoOrNull(item.listedAt),
      delivery: item.olxDeliveryEnabled === true,
      city: item.location?.city || null,
      state: stateOrNull(item.location?.state),
      observed_at: observedAt,
      source_request_url: expectedUrl
    };
  });

  return { data, rows, deliveryTrue };
}
