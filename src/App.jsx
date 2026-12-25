import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { decodeJwt } from "jose";
import Cookies from "js-cookie";
import {
    Routes,
    Route,
    Navigate,
    useNavigate,
    useLocation,
} from "react-router-dom";
import Login from "./components/Login";
import Logout from "./components/Logout";
import AllSites from "./components/AllSites";
import GlobalStyle from './styled-components/GlobalStyle';
import { API, setUnauthorizedHandler } from "./API";
import "./App.css";
import "./CSS/Admin.css";
import SingleSite from "./components/SingleSite";
import Signup from "./components/Signup";
import PendingUsers from "./components/PendingUsers";
import UserPermission from "./components/UserPermission";
import WidthAdjuster from "./components/WidthAdjuster";
import LogsPage from "./components/LogsPage";
import ControlPage from "./components/ControlPage";
import TimelinePage from "./components/TimelinePage";
import CameraPage from "./components/CameraPage";
import ChangesPage from "./components/ChangesPage";
import V2AllSites from "./components/v2/V2AllSites";
import V2SingleSite from "./components/v2/V2SingleSite";
import V2Control from "./components/v2/V2Control";
import V2Timeline from "./components/v2/V2Timeline";
import V2Cameras from "./components/v2/V2Cameras";
import V2Logs from "./components/v2/V2Logs";
import V2Users from "./components/v2/V2Users";
import { SortingStyle } from "./styled-components/allsites";
import { KeyboardNavigationProvider } from "./context";

// 로그인 후 첫 화면과 /, 알 수 없는 주소가 여는 화면 (기존 화면은 /all)
const HOME_PATH = "/v2/all";

const ChangesV2 = ({ admin, setAuth }) => <ChangesPage v2={{ admin, setAuth }} />;

const thumbnailIntervalMs = Number(import.meta.env.REACT_APP_THUMBNAIL_INTERVAL) || 60000;
const apiBaseUrl = import.meta.env.REACT_APP_API_URL;

const getInitialTheme = () => {
    if (typeof window === "undefined") return "light";
    const saved = localStorage.getItem("bm-theme");
    if (saved === "light" || saved === "dark") return saved;
    const prefersDark =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
};

const HamburgerMenu = ({ admin, isAdminPage, setAuth, onOpenKeyboardHelp, onAdminToggle, onNavigateControl, onNavigateChanges, onNavigateTimeline, onNavigateCameras }) => {
    const [showMenu, setShowMenu] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!showMenu) return;
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showMenu]);

    return (
        <div className="hamburger-menu" ref={menuRef}>
            <button
                type="button"
                className="pill-button hamburger-btn"
                onClick={() => setShowMenu(v => !v)}
                aria-label="메뉴 열기"
                aria-expanded={showMenu}>
                <span className="hamburger-icon" aria-hidden="true">
                    {showMenu ? "✕" : "☰"}
                </span>
            </button>
            {showMenu && (
                <div className="hamburger-dropdown">
                    <ThemeToggleMenuItem />
                    <button
                        type="button"
                        className="menu-item"
                        onClick={() => { onOpenKeyboardHelp(); setShowMenu(false); }}>
                        <span className="menu-item-icon">⌨️</span>
                        <span className="menu-item-label">단축키</span>
                    </button>
                    {admin && (
                        <button
                            type="button"
                            className="menu-item"
                            onClick={() => { onAdminToggle(); setShowMenu(false); }}>
                            <span className="menu-item-icon">
                                {isAdminPage ? "🖥️" : "⚙️"}
                            </span>
                            <span className="menu-item-label">
                                {isAdminPage ? "모니터" : "설정"}
                            </span>
                            <span className="menu-item-kbd">{isAdminPage ? "h" : "s"}</span>
                        </button>
                    )}
                    {admin && (
                        <button
                            type="button"
                            className="menu-item"
                            onClick={() => { setShowMenu(false); onNavigateControl(); }}>
                            <span className="menu-item-icon">💻</span>
                            <span className="menu-item-label">모듈 정보</span>
                            <span className="menu-item-kbd">c</span>
                        </button>
                    )}
                    {admin && (
                        <button
                            type="button"
                            className="menu-item"
                            onClick={() => { setShowMenu(false); onNavigateChanges(); }}>
                            <span className="menu-item-icon">🎛️</span>
                            <span className="menu-item-label">설정 변경</span>
                        </button>
                    )}
                    {admin && (
                        <button
                            type="button"
                            className="menu-item"
                            onClick={() => { setShowMenu(false); onNavigateTimeline(); }}>
                            <span className="menu-item-icon">📅</span>
                            <span className="menu-item-label">타임라인</span>
                            <span className="menu-item-kbd">t</span>
                        </button>
                    )}
                    {admin && (
                        <button
                            type="button"
                            className="menu-item"
                            onClick={() => { setShowMenu(false); onNavigateCameras(); }}>
                            <span className="menu-item-icon">📷</span>
                            <span className="menu-item-label">카메라 정보</span>
                        </button>
                    )}
                    <Logout
                        className="menu-item"
                        icon="👋"
                        label="로그아웃"
                        ariaLabel="로그아웃"
                        setAuth={setAuth}
                        onLogout={() => setShowMenu(false)}
                    />
                </div>
            )}
        </div>
    );
};

const ThemeToggleMenuItem = () => {
    const [themeMode, setThemeMode] = useState(getInitialTheme);

    useEffect(() => {
        if (typeof window === "undefined") return;
        document.documentElement.setAttribute("data-theme", themeMode);
        localStorage.setItem("bm-theme", themeMode);
    }, [themeMode]);

    const handleThemeToggle = () =>
        setThemeMode((prev) => (prev === "dark" ? "light" : "dark"));

    return (
        <button
            type="button"
            className="menu-item"
            aria-pressed={themeMode === "dark"}
            aria-label="테마 전환"
            onClick={handleThemeToggle}>
            <span className="menu-item-icon" aria-hidden="true">
                {themeMode === "dark" ? "🌙" : "☀️"}
            </span>
            <span className="menu-item-label">
                {themeMode === "dark" ? "다크 모드" : "라이트 모드"}
            </span>
        </button>
    );
};

// App 밖에 두어야 App이 다시 렌더링될 때(폴링, 테마 전환) 보호된 화면이 통째로 다시 마운트되지 않는다
const AuthGateContext = createContext({ authChecked: false, auth: false, admin: false });

const ProtectedRoute = ({ children, requireAdmin = false }) => {
    const { authChecked, auth, admin } = useContext(AuthGateContext);
    const location = useLocation();
    if (!authChecked) return null;
    if (!auth) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    if (requireAdmin && !admin) {
        return <Navigate to="/" replace />;
    }

    return children;
};

function App() {
    const [auth, setAuth] = useState(false);
    const [admin, setAdmin] = useState(false);
    const [reload, setReload] = useState(false);
    const [authSites, setAuthSites] = useState(null);
    const [authChecked, setAuthChecked] = useState(false);
    const [sortType, setSortType] = useState('name'); // 'name' | 'device' | 'status'
    const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
    const [thumbnails, setThumbnails] = useState([]);
    const [siteInformation, setSiteInformation] = useState({});
    const [staticURLs, setStaticURLs] = useState({});
    const staticCacheRef = useRef({});

    const navigate = useNavigate();
    const location = useLocation();
    const isAdminPage =
        location.pathname.startsWith("/setting") ||
        location.pathname.startsWith("/logs") ||
        location.pathname.startsWith("/control") ||
        location.pathname.startsWith("/modules") ||
        location.pathname.startsWith("/timeline") ||
        location.pathname.startsWith("/cameras");
    const isV2Page = location.pathname.startsWith("/v2");
    // 전체 현장 썸네일·현황은 기존(/all)과 v2(/v2/all) 화면이 같이 쓴다
    const isAllPage = location.pathname === "/all" || location.pathname === "/v2/all";
    const goToAllSites = () => navigate("/all");

    // API 401 응답 시 로그아웃 처리
    useEffect(() => {
        setUnauthorizedHandler(() => {
            Cookies.remove("BM");
            setAuth(false);
        });
        return () => setUnauthorizedHandler(null);
    }, []);

    useEffect(() => {
        const token = Cookies.get("BM");

        if (!token) {
            setAuth(false);
            setAdmin(false);
            setAuthSites([]);
            setAuthChecked(true);
            return;
        }

        try {
            if (decodeJwt(token).exp < parseInt(Date.now() / 1000)) {
                Cookies.remove("BM");
                setAuth(false);
                setAdmin(false);
                setAuthSites([]);
                setAuthChecked(true);
                return;
            }
        } catch (error) {
            Cookies.remove("BM");
            setAuth(false);
            setAdmin(false);
            setAuthSites([]);
            setAuthChecked(true);
            return;
        }

        API.auth({ Authorization: token })
            .then((res) => {
                const user = res?.data.user;
                if (!user) return;
                const sites = Array.isArray(user?.sites)
                    ? [...user.sites].sort()
                    : [];
                setAdmin(user.class === "bmotion");
                setAuth(true);
                setAuthSites(sites);
            })
            .catch((err) => {
                console.log("error in auth", err);
                if (err?.response?.status === 401) {
                    Cookies.remove("BM");
                    setAuth(false);
                    setAdmin(false);
                    setAuthSites([]);
                    return;
                }
                // 타임아웃·5xx 같은 일시 장애에는 토큰을 지우지 않고 토큰 내용으로 화면만 연다
                // (실제 권한은 서버가 요청마다 다시 검사한다)
                const identity = decodeJwt(token).sub || {};
                setAdmin(identity.class === "bmotion");
                setAuth(true);
                setAuthSites([]);
            })
            .finally(() => setAuthChecked(true));
    }, [auth]);

    useEffect(() => {
        if (!auth) {
            setAdmin(false);
            setAuthSites([]);
        }
    }, [auth]);

    const clearStaticCache = useCallback(() => {
        Object.values(staticCacheRef.current).forEach((entry) => {
            if (entry?.objectURL?.startsWith("blob:")) {
                URL.revokeObjectURL(entry.objectURL);
            }
        });
        staticCacheRef.current = {};
        setStaticURLs({});
    }, []);

    const fetchAllSitesData = useCallback(async () => {
        const headers = { Authorization: Cookies.get("BM") };
        try {
            const [thumbRes, infoRes] = await Promise.all([
                API.getThumbnails(headers),
                API.getAllInformation(headers),
            ]);
            setThumbnails(thumbRes.data);
            setSiteInformation(infoRes.data);
        } catch (err) {
            console.error("error fetching sites data", err);
        }
    }, []);

    useEffect(() => {
        if (!auth) {
            setThumbnails([]);
            setSiteInformation({});
            clearStaticCache();
            return;
        }

        if (!isAllPage) return;

        fetchAllSitesData();
        const intervalId = setInterval(fetchAllSitesData, thumbnailIntervalMs);
        return () => clearInterval(intervalId);
    }, [auth, reload, isAllPage, fetchAllSitesData, clearStaticCache]);

    // Keep static thumbnails cached across navigation and update only when the source url changes.
    useEffect(() => {
        if (!auth) {
            clearStaticCache();
            return;
        }

        if (!thumbnails.length) {
            clearStaticCache();
            return;
        }

        const validSites = new Set(thumbnails.map((thumb) => thumb.site));
        Object.keys(staticCacheRef.current).forEach((site) => {
            if (!validSites.has(site)) {
                const cached = staticCacheRef.current[site];
                if (cached?.objectURL?.startsWith("blob:")) {
                    URL.revokeObjectURL(cached.objectURL);
                }
                delete staticCacheRef.current[site];
            }
        });

        const fetchStaticURLs = async () => {
            const headers = { Authorization: Cookies.get("BM") };
            const nextCache = { ...staticCacheRef.current };
            const updates = {};

            for (const thumbnail of thumbnails) {
                const cached = nextCache[thumbnail.site];
                const recentPhoto =
                    siteInformation[thumbnail.site]?.recent_photo;
                const cacheKey = `${thumbnail.url}|${recentPhoto || ""}`;
                if (cached && cached.source === cacheKey) continue;

                try {
                    const cacheBuster = `?_t=${Date.now()}`;
                    const response = await API.getStatic(
                        headers,
                        thumbnail.url + cacheBuster,
                    );
                    const objectURL = URL.createObjectURL(response.data);

                    if (
                        cached?.objectURL &&
                        cached.objectURL.startsWith("blob:") &&
                        cached.objectURL !== objectURL
                    ) {
                        URL.revokeObjectURL(cached.objectURL);
                    }

                    nextCache[thumbnail.site] = {
                        source: cacheKey,
                        objectURL,
                    };

                    updates[thumbnail.site] = objectURL;
                } catch (err) {
                    const fallback = apiBaseUrl + "/static/no_image_today.jpg";

                    nextCache[thumbnail.site] = {
                        source: cacheKey,
                        objectURL: fallback,
                    };

                    updates[thumbnail.site] = fallback;
                }
            }

            staticCacheRef.current = nextCache;
            if (Object.keys(updates).length) {
                setStaticURLs((prev) => {
                    const merged = { ...prev, ...updates };
                    const prevKeys = Object.keys(prev);
                    const mergedKeys = Object.keys(merged);
                    if (
                        prevKeys.length === mergedKeys.length &&
                        prevKeys.every((k) => merged[k] === prev[k])
                    ) {
                        return prev; // no actual change
                    }
                    return merged;
                });
            }
            // ensure we propagate existing cache for sites without updates
            setStaticURLs((prev) => {
                const full = {};
                Object.entries(nextCache).forEach(([site, entry]) => {
                    full[site] = entry.objectURL;
                });
                const prevKeys = Object.keys(prev);
                const fullKeys = Object.keys(full);
                if (
                    prevKeys.length === fullKeys.length &&
                    prevKeys.every((k) => full[k] === prev[k])
                ) {
                    return prev;
                }
                return full;
            });
        };

        fetchStaticURLs();
    }, [auth, thumbnails, clearStaticCache]);

    const handleOpenKeyboardHelp = useCallback(() => setShowKeyboardHelp(true), []);

    const handleAdminToggle = useCallback(() => {
        if (!admin) return;
        navigate(isAdminPage ? "/all" : "/setting");
    }, [admin, isAdminPage, navigate]);

    const handleNavigateControl = useCallback(() => {
        navigate("/modules");
    }, [navigate]);

    const handleNavigateTimeline = useCallback(() => {
        navigate("/timeline");
    }, [navigate]);

    const handleNavigateCameras = useCallback(() => {
        navigate("/cameras");
    }, [navigate]);

    const handleLoginSuccess = (redirectTo = HOME_PATH) => {
        navigate(redirectTo, { replace: true });
    };

    const handleSelectSite = (siteName) =>
        navigate(`/site/${encodeURIComponent(siteName)}`);

    return (
        <AuthGateContext.Provider value={{ authChecked, auth, admin }}>
        <KeyboardNavigationProvider>
        <div className="app-shell">
            <GlobalStyle />
            {auth && !isV2Page && (
                <div className="user">
                    <button
                        type="button"
                        className="ci-background"
                        aria-label="전체 현장 보기"
                        onClick={goToAllSites}
                    />
                    <div className="header-center">
                        {isAllPage && (
                            <SortingStyle className="header-controls">
                                <div className="control-group">
                                    <span className="control-label">정렬</span>
                                    <button
                                        className="control-btn"
                                        onClick={() => setSortType((prev) =>
                                            prev === 'name' ? 'device' : prev === 'device' ? 'status' : 'name'
                                        )}>
                                        {sortType === 'name' ? "🏗️ 현장이름" : sortType === 'device' ? "🔢 모듈번호" : "🚥 현장상태"}
                                    </button>
                                </div>
                                <WidthAdjuster />
                            </SortingStyle>
                        )}
                    </div>
                    <HamburgerMenu
                        admin={admin}
                        isAdminPage={isAdminPage}
                        setAuth={setAuth}
                        onOpenKeyboardHelp={handleOpenKeyboardHelp}
                        onAdminToggle={handleAdminToggle}
                        onNavigateControl={handleNavigateControl}
                        onNavigateChanges={() => navigate("/control")}
                        onNavigateTimeline={handleNavigateTimeline}
                        onNavigateCameras={handleNavigateCameras}
                    />
                    </div>
                )}

            {showKeyboardHelp && (
                <div className="keyboard-help-overlay" onClick={() => setShowKeyboardHelp(false)}>
                    <div className="keyboard-help-modal" onClick={e => e.stopPropagation()}>
                        <h3>키보드 단축키</h3>
                        <div className="shortcut-group">
                            <h4>All (전체 현장)</h4>
                            <div className="shortcut-row"><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd><span>썸네일 탐색</span></div>
                            <div className="shortcut-row"><kbd>Enter</kbd><span>선택한 현장 열기</span></div>
                            {admin && <div className="shortcut-row"><kbd>M</kbd><span>요약보기 열기</span></div>}
                        </div>
                        <div className="shortcut-group">
                            <h4>Single (개별 현장)</h4>
                            <div className="shortcut-row"><kbd>←</kbd><kbd>→</kbd><span>이전/다음 시간</span></div>
                            <div className="shortcut-row"><kbd>↑</kbd><kbd>↓</kbd><span>이전/다음 날짜</span></div>
                            <div className="shortcut-row"><kbd>[</kbd><kbd>]</kbd><span>이전/다음 현장</span></div>
                            <div className="shortcut-row"><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><span>뷰 모드 전환</span></div>
                        </div>
                        <div className="shortcut-group">
                            <h4>전역</h4>
                            <div className="shortcut-row"><kbd>H</kbd><span>전체 현장으로 이동</span></div>
                            <div className="shortcut-row"><kbd>T</kbd><span>타임라인</span></div>
                            <div className="shortcut-row"><kbd>ESC</kbd><span>뒤로가기 / 닫기</span></div>
                        </div>
                        <button className="close-help-btn" onClick={() => setShowKeyboardHelp(false)}>닫기</button>
                    </div>
                </div>
            )}

            <div className="main-content">
                <Routes>
                    <Route
                        path="/login"
                        element={
                            auth ? (
                                <Navigate to={HOME_PATH} replace />
                            ) : (
                                <div className="landing">
                                    <Login
                                        setAuth={setAuth}
                                        onLoginSuccess={() =>
                                            handleLoginSuccess(
                                                location.state?.from
                                                    ?.pathname || HOME_PATH,
                                            )
                                        }
                                        onSwitchToSignup={() =>
                                            navigate("/signup")
                                        }
                                    />
                                </div>
                            )
                        }
                    />
                    <Route
                        path="/signup"
                        element={
                            auth ? (
                                <Navigate to={HOME_PATH} replace />
                            ) : (
                                <div className="landing">
                                    <Signup
                                        onSwitchToLogin={() =>
                                            navigate("/login")
                                        }
                                    />
                                </div>
                            )
                        }
                    />
                    <Route
                        path="/site/:siteId"
                        element={
                            <ProtectedRoute>
                                <div className="display">
                                    <SingleSite authSites={authSites} />
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/setting"
                        element={
                            <ProtectedRoute requireAdmin>
                                <div className="display">
                                    <div className="admin-page">
                                        <div className="user-permission">
                                            <UserPermission
                                                reload={reload}
                                                setReload={setReload}
                                            />
                                        </div>
                                        <div className="user-approval">
                                            <PendingUsers
                                                setReload={setReload}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/logs"
                        element={
                            <ProtectedRoute requireAdmin>
                                <div className="display">
                                    <LogsPage />
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/"
                        element={
                            <Navigate to={auth ? HOME_PATH : "/login"} replace />
                        }
                    />
                    <Route
                        path="/all"
                        element={
                            <ProtectedRoute>
                                <div className="display">
                                    <AllSites
                                        admin={admin}
                                        sortType={sortType}
                                        thumbnails={thumbnails}
                                        siteInformation={siteInformation}
                                        staticURLs={staticURLs}
                                        onSelectSite={handleSelectSite}
                                    />
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/modules"
                        element={
                            <ProtectedRoute requireAdmin>
                                <div className="display">
                                    <ControlPage />
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/timeline"
                        element={
                            <ProtectedRoute requireAdmin>
                                <div className="display">
                                    <TimelinePage />
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/cameras"
                        element={
                            <ProtectedRoute requireAdmin>
                                <div className="display">
                                    <CameraPage />
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    {/* v2: 휴대폰 우선 화면. 안정되면 기본 화면으로 전환한다 */}
                    <Route path="/v2" element={<Navigate to="/v2/all" replace />} />
                    <Route
                        path="/v2/all"
                        element={
                            <ProtectedRoute>
                                <div className="display v2-display">
                                    <V2AllSites
                                        admin={admin}
                                        setAuth={setAuth}
                                        thumbnails={thumbnails}
                                        siteInformation={siteInformation}
                                        staticURLs={staticURLs}
                                    />
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/v2/site/:siteId"
                        element={
                            <ProtectedRoute>
                                <div className="display v2-display">
                                    <V2SingleSite authSites={authSites} admin={admin} setAuth={setAuth} />
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    {[
                        ["/v2/modules", V2Control],
                        ["/v2/control", ChangesV2],
                        ["/v2/timeline", V2Timeline],
                        ["/v2/cameras", V2Cameras],
                        ["/v2/logs", V2Logs],
                        ["/v2/users", V2Users],
                    ].map(([path, Page]) => (
                        <Route
                            key={path}
                            path={path}
                            element={
                                <ProtectedRoute requireAdmin>
                                    <div className="display v2-display">
                                        <Page admin={admin} setAuth={setAuth} />
                                    </div>
                                </ProtectedRoute>
                            }
                        />
                    ))}
                    <Route path="/changes" element={<Navigate to="/control" replace />} />
                    <Route
                        path="/control"
                        element={
                            <ProtectedRoute requireAdmin>
                                <div className="display">
                                    <ChangesPage />
                                </div>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="*"
                        element={
                            <Navigate to={auth ? HOME_PATH : "/login"} replace />
                        }
                    />
                </Routes>
            </div>
        </div>
        </KeyboardNavigationProvider>
        </AuthGateContext.Provider>
    );
}

export default App;
