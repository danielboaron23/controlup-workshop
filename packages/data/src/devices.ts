// Devices a script can run on. Offline devices are listed but cannot be selected.
export interface Device {
  id: string
  name: string
  online: boolean
}

export const devices: Device[] = [
  { id: 'FIN-LT-0457', name: 'FIN-LT-0457', online: true },
  { id: 'HR-LT-0201', name: 'HR-LT-0201', online: true },
  { id: 'OPS-WS-0112', name: 'OPS-WS-0112', online: true },
  { id: 'ENG-WS-0220', name: 'ENG-WS-0220', online: true },
  { id: 'ENG-WS-0221', name: 'ENG-WS-0221', online: true },
  { id: 'SALES-LT-0033', name: 'SALES-LT-0033', online: true },
  { id: 'SUP-DT-0098', name: 'SUP-DT-0098', online: true },
  { id: 'LEG-LT-0012', name: 'LEG-LT-0012', online: true },
  { id: 'FIN-WS-0140', name: 'FIN-WS-0140', online: true },
  { id: 'MKT-LT-0075', name: 'MKT-LT-0075', online: true },
  { id: 'MAC-MBP-09', name: 'MAC-MBP-09', online: false },
  { id: 'HR-DT-0310', name: 'HR-DT-0310', online: false },
  { id: 'OPS-LT-0099', name: 'OPS-LT-0099', online: false },
  { id: 'LAB-WS-0003', name: 'LAB-WS-0003', online: false },
]

/** The devices preselected when the Run panel opens. */
export const defaultRunDeviceIds: string[] = ['FIN-LT-0457', 'HR-LT-0201', 'OPS-WS-0112', 'ENG-WS-0220']
