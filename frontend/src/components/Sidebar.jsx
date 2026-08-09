import {
    <>
      {/* Mobile top bar: visible on small screens */}
      <div className="mobile-topbar">
        <div className="logo-icon mobile-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 15a4 4 0 0 0 4 4h9a5 5 0 0 0 .9-9.9A7 7 0 1 0 3 15z" />
          </svg>
        </div>
        <button className="mobile-refresh" onClick={onRefresh} title="Refresh">
          <RefreshCw size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 15a4 4 0 0 0 4 4h9a5 5 0 0 0 .9-9.9A7 7 0 1 0 3 15z" />
            </svg>
          </div>
        </div>
        {/* Only show logo and refresh button per design request */}
        <div className="sidebar-bottom">
          <button className="sidebar-item sidebar-refresh" onClick={onRefresh} title="Refresh">
            <RefreshCw size={20} />
          </button>
        </div>
      </nav>
    </>
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M3 15a4 4 0 0 0 4 4h9a5 5 0 0 0 .9-9.9A7 7 0 1 0 3 15z" />
          </svg>
        </div>
      </div>
      {/* Only show logo and refresh button per design request */}

      <div className="sidebar-bottom">
        <button
          className="sidebar-item sidebar-refresh"
          onClick={onRefresh}
          title="Refresh"
        >
          <RefreshCw size={20} />
        </button>
      </div>
    </nav>
  );
}
