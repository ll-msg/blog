import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation, useMatch, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  Drawer,
  Input,
  Layout as AntLayout,
  Space,
  Typography,
} from 'antd';
import { FaGithub, FaHome, FaInfoCircle, FaBars, FaSearch, FaPlus, FaList } from 'react-icons/fa';
import CategorySideBar from './CategorySideBar';
import { apiCall, API_BASE } from './Helper';
import {
  buttonClass,
  desktopNavClass,
  directoryAsideClass,
  directoryToggleActiveClass,
  directoryToggleClass,
  drawerClass,
  headerClass,
  headerRowClass,
  iconButtonClass,
  inputClass,
  layoutContainer,
  mobileMenuButtonClass,
  mobileSiteTitleClass,
  navLinkActiveClass,
  navLinkClass,
  pageClass,
  shellClass,
  sidebarTitleClass,
  siteTitleClass,
} from '../styles';

const { Header, Content } = AntLayout;
const { Text, Title } = Typography;

function NavLinks({ onNavigate }) {
  return (
    <Space size={20} wrap>
      <NavLink to="/" end onClick={onNavigate}>
        {({ isActive }) => (
          <Text strong={isActive} className={`${navLinkClass} ${isActive ? navLinkActiveClass : ''}`}>
            Home
          </Text>
        )}
      </NavLink>
      <NavLink to="/about" onClick={onNavigate}>
        {({ isActive }) => (
          <Text strong={isActive} className={`${navLinkClass} ${isActive ? navLinkActiveClass : ''}`}>
            About
          </Text>
        )}
      </NavLink>
    </Space>
  );
}

export default function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [input, setInput] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const articleMatch = useMatch('/article/:articleId');
  const isArticlePage = Boolean(articleMatch);
  const currentArticleId = articleMatch ? Number(articleMatch.params.articleId) : undefined;
  const [directoryOpen, setDirectoryOpen] = useState(isArticlePage);
  const [directoryDrawerOpen, setDirectoryDrawerOpen] = useState(false);

  // The directory is open by default only while reading an article. Moving between articles keeps
  // whatever the reader chose; entering or leaving the article section resets it.
  useEffect(() => {
    setDirectoryOpen(isArticlePage);
  }, [isArticlePage]);

  useEffect(() => {
    apiCall('GET', `${API_BASE}/logged`).then((data) => {
      if (data && data.role !== 'guest') {
        setLoggedIn(true);
        setUser(data);
      }
    });
  }, []);

  useEffect(() => {
    if (location.pathname === '/' || location.pathname === '/about') {
      setInput('');
    }
  }, [location.pathname]);

  const searchValue = useMemo(() => input.trim(), [input]);

  const toggleDirectory = () => {
    // Below the md breakpoint there is no room for a sidebar column, so use a drawer instead.
    if (window.matchMedia('(max-width: 767px)').matches) {
      setDirectoryDrawerOpen(true);
      return;
    }
    setDirectoryOpen((open) => !open);
  };

  const handleLogin = () => {
    window.location.href = `${API_BASE}/auth/github`;
  };

  const search = (value = searchValue) => {
    const next = value.trim();
    if (!next) return;
    navigate(`/search?q=${encodeURIComponent(next)}`);
    setMobileOpen(false);
  };

  return (
    <AntLayout className={shellClass}>
      <Header className={`${headerClass} !h-auto !leading-none !p-0`}>
        <div className={`${layoutContainer} py-[18px] max-md:py-3`}>
          <div className={headerRowClass}>
            <div className="flex min-w-0 flex-1 items-center gap-6 max-md:gap-3">
              {isArticlePage ? (
                <Button
                  icon={<FaList />}
                  onClick={toggleDirectory}
                  className={`${buttonClass} ${directoryToggleClass} ${iconButtonClass} ${directoryOpen ? directoryToggleActiveClass : ''}`}
                  aria-label="Browse all posts"
                  aria-pressed={directoryOpen}
                >
                  <span className="max-md:hidden">Browse all posts</span>
                </Button>
              ) : (
                // Keeps the phone title centered when there is no button on the left.
                <div className="hidden w-10 shrink-0 max-md:block" aria-hidden="true" />
              )}
              <NavLink to="/" end className={`${siteTitleClass} ${mobileSiteTitleClass} !text-[18px] whitespace-nowrap`}>
                ◢ YANRAN_BLOG
              </NavLink>
              <div className="hidden md:flex">
                <NavLinks />
              </div>
            </div>

            <div className={desktopNavClass}>
              <Input
                allowClear
                value={input}
                placeholder="Search articles and notes..."
                prefix={<FaSearch />}
                onChange={(event) => setInput(event.target.value)}
                onPressEnter={(event) => search(event.target.value)}
                className={`${inputClass} !w-80`}
              />
              {loggedIn ? (
                <Avatar src={user?.avatar} alt="header-avatar" />
              ) : (
                <Button icon={<FaGithub />} onClick={handleLogin} className={buttonClass}>
                  GitHub Login
                </Button>
              )}
            </div>

            <Button
              icon={<FaBars />}
              onClick={() => setMobileOpen(true)}
              className={`${buttonClass} ${directoryToggleClass} ${iconButtonClass} ${mobileMenuButtonClass}`}
              aria-label="Open menu"
            />
          </div>
        </div>
      </Header>

      <Drawer
        placement="left"
        onClose={() => setMobileOpen(false)}
        open={mobileOpen}
        className={drawerClass}
      >
        <Space orientation="vertical" size={20} className={pageClass}>
          {loggedIn && (
            <div className="flex items-center gap-3 border border-[#4df0ff]/25 bg-[#4df0ff]/5 px-3 py-3">
              <Avatar src={user?.avatar} alt="menu-avatar" />
              <div className="min-w-0">
                <div className="truncate font-mono text-[14px] text-[#eaffff]">{user?.username}</div>
              </div>
            </div>
          )}
          <Input.Search
            allowClear
            value={input}
            placeholder="Search the blog"
            onChange={(event) => setInput(event.target.value)}
            onSearch={search}
            enterButton
            className={inputClass}
          />
          <Button className={buttonClass} icon={<FaHome />} block onClick={() => { navigate('/'); setMobileOpen(false); }}>
            Home
          </Button>
          <Button className={buttonClass} icon={<FaInfoCircle />} block onClick={() => { navigate('/about'); setMobileOpen(false); }}>
            About
          </Button>
          {user?.role === 'admin' && (
            <Button className={buttonClass} icon={<FaPlus />} block onClick={() => { navigate('/content/create'); setMobileOpen(false); }}>
              Create article
            </Button>
          )}
          {!loggedIn && (
            <Button className={buttonClass} icon={<FaGithub />} block onClick={handleLogin}>
              GitHub Login
            </Button>
          )}
        </Space>
      </Drawer>

      <Drawer
        title="Directory"
        placement="left"
        onClose={() => setDirectoryDrawerOpen(false)}
        open={directoryDrawerOpen}
        className={drawerClass}
      >
        <CategorySideBar article={currentArticleId} onNavigate={() => setDirectoryDrawerOpen(false)} />
      </Drawer>

      <Content>
        <div
          className={`${layoutContainer} flex items-start gap-10 py-10 pb-[72px] max-md:pt-7`}
          data-directory={directoryOpen ? 'open' : 'closed'}
        >
          {directoryOpen && (
            <aside className={directoryAsideClass}>
              <Typography>
                <Title level={5} className={sidebarTitleClass}>Directory</Title>
              </Typography>
              <CategorySideBar article={currentArticleId} />
            </aside>
          )}
          <main className={`${pageClass} @container min-w-0 flex-1`}>{children}</main>
        </div>
      </Content>
    </AntLayout>
  );
}
