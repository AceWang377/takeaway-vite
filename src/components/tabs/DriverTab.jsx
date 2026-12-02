import DriverOrders from '../orders/DriverTable';
import './DriverTab.css';

export default function DriverTab({
  todayOrdersDate,
  setTodayOrdersDate,
  driverPageFilter,
  setDriverPageFilter,
  drivers,
  driverMap,
  normalDriverOrders,
  tempDriverOrders,
  updatePaymentMethod,
  ordersLoading,
  ordersTableError,
  onRefresh,
  refreshAvailable,
}) {
  const showDriver = driverPageFilter === 'all';
  const showEmpty = !ordersLoading && !ordersTableError;

  return (
    <div className="rider-workspace">
      <header className="rider-header">
        <h1>骑手端</h1>
        <button type="button" onClick={onRefresh} disabled={ordersLoading || !refreshAvailable}>
          {ordersLoading ? '刷新中' : '刷新'}
        </button>
      </header>

      <div className="rider-filters">
        <label>
          <span>日期</span>
          <input type="date" value={todayOrdersDate} onChange={(e) => setTodayOrdersDate(e.target.value)} />
        </label>
        <label>
          <span>骑手</span>
          <select value={driverPageFilter} onChange={(e) => setDriverPageFilter(e.target.value)}>
            <option value="all">全部骑手</option>
            {drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
          </select>
        </label>
      </div>

      {ordersLoading && <p className="rider-status" role="status">正在读取订单…</p>}
      {ordersTableError && <p className="rider-status rider-error" role="alert">{ordersTableError}</p>}

      {(normalDriverOrders.length > 0 || showEmpty) && (
        <section className="rider-order-section" aria-labelledby="rider-normal-orders">
          <h2 id="rider-normal-orders">正常订单</h2>
          <DriverOrders
            orders={normalDriverOrders}
            onTogglePaymentMethod={updatePaymentMethod}
            driverMap={driverMap}
            showDriver={showDriver}
            emptyMessage="所选日期暂无正常订单。"
          />
        </section>
      )}

      {(tempDriverOrders.length > 0 || showEmpty) && (
        <section className="rider-order-section rider-dinner" aria-labelledby="rider-dinner-orders">
          <h2 id="rider-dinner-orders">晚餐</h2>
          <DriverOrders
            orders={tempDriverOrders}
            onTogglePaymentMethod={updatePaymentMethod}
            driverMap={driverMap}
            showDriver={showDriver}
            emptyMessage="所选日期暂无晚餐订单。"
          />
        </section>
      )}
    </div>
  );
}
