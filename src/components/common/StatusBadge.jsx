import { Badge } from '../ui/Badge';
import { STAFF_STATUS, STOCK_STATUS } from '../../constants/status';

const STATUS_VARIANT_MAP = {
  [STAFF_STATUS.ACTIVE]: 'success',
  [STAFF_STATUS.INACTIVE]: 'neutral',
  [STOCK_STATUS.IN_STOCK]: 'success',
  [STOCK_STATUS.LOW_STOCK]: 'warning',
  [STOCK_STATUS.OUT_OF_STOCK]: 'danger',
};

export function StatusBadge({ status }) {
  return <Badge variant={STATUS_VARIANT_MAP[status] || 'neutral'}>{status}</Badge>;
}
