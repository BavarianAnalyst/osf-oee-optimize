import { OeeData } from './types';

declare const ctx: {
  mcp: { call(name: string, args: Record<string, unknown>): any };
  log(msg: string): void;
};

export function loadAllData(): OeeData {
  ctx.log('Loading OEE data from 4 MCP servers...');

  // ERP data
  const oeeOverview = safeCall('factory_get_latest_oee', {});
  const orders = safeCall('factory_get_open_orders', {});
  const machines = safeCall('factory_get_machines', {});

  // Fertigung data
  const shiftSchedule = safeCall('fertigung_get_schichtplan', {});
  const productionOrders = safeCall('fertigung_get_fertigungsauftraege', { status: 'aktiv' });
  const downtimes = safeCall('fertigung_get_stillstaende', { zeitraum: 'heute' });
  const processParams = safeCall('fertigung_get_prozessparameter', {});

  // QMS data
  const qualityNotifications = safeCall('qms_get_qualitaetsmeldungen', { status: 'offen' });
  const spcData = safeCall('qms_get_spc_daten', {});
  const audits = safeCall('qms_get_audit_ergebnisse', {});

  // WMS data
  const inventory = safeCall('wms_get_bestandsuebersicht', {});
  const movements = safeCall('wms_get_lagerbewegungen', { zeitraum: 'heute' });

  // Per-machine OEE details for bottom performers
  const machineList = Array.isArray(machines) ? machines : (machines?.machines || []);
  const machineDetails: Record<string, any> = {};

  // Get detailed OEE for up to 10 machines
  const sortedMachines = [...machineList]
    .filter((m: any) => m.oee != null)
    .sort((a: any, b: any) => (a.oee || 100) - (b.oee || 100))
    .slice(0, 10);

  for (const m of sortedMachines) {
    const id = m.machine_id || m.id || m.name;
    if (id) {
      const detail = safeCall('factory_get_machine_oee', { machine_id: id });
      if (detail) machineDetails[id] = detail;
    }
  }

  ctx.log(`Loaded data: ${machineList.length} machines, ${sortedMachines.length} detailed, ${Object.keys(machineDetails).length} OEE details`);

  return {
    oeeOverview,
    machines: machineList,
    machineDetails,
    orders: {
      openOrders: orders,
      productionOrders,
      shiftSchedule,
    },
    qualityData: {
      notifications: qualityNotifications,
      spc: spcData,
      audits,
    },
    inventoryData: {
      overview: inventory,
      movements,
    },
    maintenanceData: {
      downtimes,
    },
    processData: {
      params: processParams,
    },
  };
}

export function gatherDeepDiveData(machineIds: string[]): Record<string, any> {
  const results: Record<string, any> = {};
  for (const id of machineIds.slice(0, 5)) {
    ctx.log(`Deep-dive data for machine ${id}...`);
    results[id] = {
      oee: safeCall('factory_get_machine_oee', { machine_id: id }),
      downtimes: safeCall('fertigung_get_stillstaende', { maschine: id, zeitraum: 'woche' }),
      quality: safeCall('qms_get_spc_daten', { maschine: id }),
    };
  }
  return results;
}

function safeCall(toolName: string, args: Record<string, unknown>): any {
  try {
    const result = ctx.mcp.call(toolName, args);
    if (typeof result === 'string') {
      try { return JSON.parse(result); } catch { return result; }
    }
    return result;
  } catch (e: any) {
    ctx.log(`MCP call ${toolName} failed: ${e.message}`);
    return null;
  }
}
