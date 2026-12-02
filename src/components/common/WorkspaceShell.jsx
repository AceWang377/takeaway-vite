import { useRef, useState } from 'react';
import './workspace.css';

const workflows = [
  ['todayOrders', '今日订单'],
  ['orders', '录单'],
  ['driver', '骑手端'],
];

const management = [
  ['customers', '客户库'],
  ['dashboard', '统计'],
  ['cashflow', '现金流'],
  ['settings', '设置'],
];

const icons = {
  todayOrders: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6h.01M4 12h.01M4 18h.01" strokeWidth="3" /></>,
  orders: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M12 8v8M8 12h8" /></>,
  driver: <><circle cx="5.5" cy="16.5" r="3.5" /><circle cx="18.5" cy="16.5" r="3.5" /><path d="M5.5 16.5 9 11h7m2.5 5.5L15 6h-3m-3 5H6" /></>,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />,
  account: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
};

function WorkspaceIcon({ name }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

export default function WorkspaceShell({
  activeTab,
  onNavigate,
  accountDialogRef,
  isAdmin,
  authUserEmail,
  onSendLoginLink,
  onLogout,
  children,
}) {
  const moreRef = useRef(null);
  const [email, setEmail] = useState('');
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountError, setAccountError] = useState('');
  const [loginSent, setLoginSent] = useState(false);

  function openAccount() {
    moreRef.current?.hidePopover();
    accountDialogRef.current?.showModal();
  }

  function navigate(key) {
    moreRef.current?.hidePopover();
    onNavigate(key);
  }

  async function submitAccount(event) {
    event.preventDefault();
    if (accountBusy) return;
    setAccountBusy(true);
    setAccountError('');
    setLoginSent(false);
    try {
      if (isAdmin) {
        await onLogout();
        accountDialogRef.current?.close();
      } else {
        await onSendLoginLink(email.trim());
        setLoginSent(true);
      }
    } catch (error) {
      setAccountError(error.message || '账户操作失败，请重试。');
    } finally {
      setAccountBusy(false);
    }
  }

  function renderNavItem([key, label], withIcon = false) {
    return (
      <button key={key} type="button" className="workspace-nav-item" aria-current={activeTab === key ? 'page' : undefined} onClick={() => navigate(key)}>
        {withIcon && <WorkspaceIcon name={key} />}
        <span>{label}</span>
      </button>
    );
  }

  const managementPage = management.find(([key]) => key === activeTab);
  const accountLabel = isAdmin ? '管理员' : '管理员登录';
  return (
    <div className="workspace">
      <aside className="workspace-sidebar">
        <div className="workspace-brand">外卖工作台</div>
        <nav aria-label="工作台">
          <div className="workspace-nav-group">
            <div className="workspace-nav-label">接单与配送</div>
            {workflows.map((item) => renderNavItem(item))}
          </div>
          <div className="workspace-nav-group">
            <div className="workspace-nav-label">经营管理</div>
            {management.map((item) => renderNavItem(item))}
          </div>
        </nav>
        <button type="button" className="workspace-account" onClick={openAccount}>
          <WorkspaceIcon name="account" />
          {accountLabel}
        </button>
      </aside>

      <main className={managementPage ? 'workspace-main workspace-management' : 'workspace-main'}>
        {managementPage && <h1 className="workspace-heading">{managementPage[1]}</h1>}
        {children}
      </main>

      <nav aria-label="手机工作台" className="workspace-mobile-nav">
        {workflows.map((item) => renderNavItem(item, true))}
        <button type="button" className="workspace-nav-item" popoverTarget="workspace-more">
          <WorkspaceIcon name="more" />
          <span>更多</span>
        </button>
      </nav>
      <div id="workspace-more" popover="auto" className="workspace-more" ref={moreRef}>
        <nav aria-label="经营管理">
          {management.map((item) => renderNavItem(item))}
          <button type="button" className="workspace-nav-item" onClick={openAccount}>{accountLabel}</button>
        </nav>
      </div>

      <dialog
        ref={accountDialogRef}
        className="workspace-account-dialog"
        aria-labelledby="workspace-account-title"
        onClose={() => { setAccountError(''); setLoginSent(false); }}
      >
        <form onSubmit={submitAccount}>
          <div className="workspace-dialog-header">
            <h2 id="workspace-account-title">{isAdmin ? '管理员账户' : '管理员登录'}</h2>
            <button type="button" aria-label="关闭" className="workspace-close" onClick={() => accountDialogRef.current?.close()}>×</button>
          </div>
          {isAdmin ? (
            <p>{authUserEmail}</p>
          ) : (
            <label className="workspace-account-email">
              管理员邮箱
              <input autoComplete="email" type="email" name="admin-email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
          )}
          {accountError && <p role="alert" className="workspace-account-error">{accountError}</p>}
          {loginSent && <p role="status">登录链接已发送，请查收邮箱。</p>}
          <div className="workspace-dialog-footer">
            <button type="submit" className="workspace-primary" disabled={accountBusy}>{accountBusy ? '处理中…' : isAdmin ? '退出管理员' : '发送登录链接'}</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
