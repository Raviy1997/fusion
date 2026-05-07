import { useEffect, Fragment, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { styled } from '@mui/material/styles';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Typography from '@mui/material/Typography';
import Collapse from '@mui/material/Collapse';
import Box from '@mui/material/Box';
import Icon from 'src/@core/components/icon';
import { Chip, IconButton } from '@mui/material';
import { useAuth } from 'src/hooks/authentication/useAuth';
import { useCart } from 'src/context/CartContext';
import { logUserActivity } from 'src/@core/layouts/utils';

const menuIcons = {
  "1": "mdi:home-outline",
  "2": "mdi:cube",
  "14": "mdi:lightning-bolt-outline",
  "5": "mdi:cash-check",
  "6": "mdi:cart-plus",
  "7": "mdi:shopping",
  "8": "mdi:package-variant-closed",
  "9": "mdi:lightning-bolt-outline",
  "15": "mdi:pulse",
  "10": "mdi:account-multiple-outline",
  "11": "mdi:cloud-arrow-up-outline",
  "12": "mdi:file-outline",
  "16": "mdi:grid-large",
  "17": "mdi:earth"
};

const menuPath = {
  "1": [{ name: "1", path: "/dashboards/analytics/" }],
  "2": [{ name: "2", path: "/products/" }],
  "14": [{ name: "14", path: "/tray-minder/" }],
  "5": [
    { name: "13", path: "/sales/bill-facility/" },
    { name: "1", path: "/sales/orders-without-po/" },
    { name: "2", path: "/sales/orders-with-po/" },
    { name: "17", path: "/sales/override-requests/" }
  ],
  "6": [
    { name: "14", path: "/request-inventory/" },
    { name: "3", path: "/inventory/saved-orders/" },
    { name: "4", path: "/inventory/submitted-orders/" },
  ],
  "7": [
    { name: "5", path: "/report/sales/sales-commission-summary/" },
    { name: "6", path: "/report/sales/sales-order-summary/" },
    { name: "16", path: "/report/itemized-sales/" },
    { name: "19", path: "/report/sales/salesCommissionSummaryStatement/" },
  ],
  "8": [{ name: "7", path: "/report/inventory/available-for-sales/" }],
  "9": [
    { name: "8", path: "/report/sales-orders-with-pricing/" },
    { name: "9", path: "/report/sales-orders-without-pricing/" },
    { name: "15", path: "/reports/royalty-report/" },
    { name: "18", path: "/reports/training-report/" },
  ],
  "15": [{ name: "15", path: "/report/doctor/" }],
  "10": [
    { name: "10", path: "/myteam/mydistributors/" },
    { name: "11", path: "/my-doctors/" },
    { name: "12", path: "/myteam/myfacilities/" }
  ],
  "11": [{ name: "11", path: "/forms/" }],
  "12": [{ name: "12", path: "/resource-center/" }],
  "16": [{ name: "16", path: "/product-category-dashboard/" }],
  "17": [{ name: "17", path: "/national-account-dashboard/" }],
};

const MenuItemTextWrapper = styled(Box)(({ theme }) => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  transition: 'opacity .25s ease-in-out',
  '&.expanded': {
    fontWeight: 600,
    color: theme.palette.primary.main
  }
}));

const MenuNavLink = styled(ListItemButton)(({ theme }) => ({
  width: '100%',
  marginLeft: theme.spacing(3),
  borderRadius: theme.shape.borderRadius,
  '&:hover': { backgroundColor: theme.palette.action.hover },
  '&.active': {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.common.white
  }
}));

const VerticalNavItems = ({ settings, groupActive, setGroupActive, setNavVisible, hidden }) => {
  const router = useRouter();
  const userData = useAuth();
  const { cartCounts } = useCart();
  const [token, setToken] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('accessToken');
      setToken(storedToken);
    }
  }, []);
  const sourceMenu = userData?.user?.custom_menu_accessibility ?? userData?.user?.roleMenu ?? [];

  const normalizePath = path => path?.replace(/\/$/, "").toLowerCase();

  const filterActive = (menu = []) => menu.filter(menuItem => {
    const hasActiveSubItems = Array.isArray(menuItem.menu_items) && menuItem.menu_items.some(sub => sub.isActive === 1);
    return menuItem.isActive === 1 || hasActiveSubItems;
  });

  const buildDynamicMenuMaps = (menu) => {
    const icons = {};
    const paths = {};

    for (const section of menu) {
      for (const mainItem of section.menu) {
        const mainId = String(mainItem.main_menu_id);
        const subItems = mainItem.menu_items || [];

        icons[mainId] = menuIcons[mainId] || "mdi:help-circle-outline";

        const mappedPaths = [];

        if (subItems.length > 0) {
          for (const item of subItems) {
            const match = menuPath[mainId]?.find(
              p => parseInt(p.name) === parseInt(item.menu_item_id)
            );
            mappedPaths.push({
              name: item.menu_item_name,
              id: item.menu_item_id,
              path: match?.path || "#"
            });
          }
        } else {
          // Only fallback to main_menu_id path if there are no submenu items
          const match = menuPath[mainId]?.find(
            p => parseInt(p.name) === parseInt(mainItem.main_menu_id)
          );
          mappedPaths.push({
            name: mainItem.main_menu_name,
            id: mainItem.main_menu_id,
            path: match?.path || "#"
          });
        }

        paths[mainId] = mappedPaths;
      }
    }

    return { icons, paths };
  };

  const { icons: menuIconsMap, paths: menuPathsMap } = buildDynamicMenuMaps(sourceMenu);

  useEffect(() => {
    if (settings.navCollapsed) {
      setGroupActive([]);
      return;
    }

    const currentPath = normalizePath(router.asPath);

    const activeMenuItems = sourceMenu.flatMap(section => filterActive(section.menu));

    for (let menuItem of activeMenuItems) {
      const id = String(menuItem.main_menu_id);
      const paths = menuPathsMap[id] || [];

      const topLevelPath = paths.find(p => parseInt(p.id) === menuItem.main_menu_id)?.path;

      const isTopLevelActive = topLevelPath && currentPath.startsWith(normalizePath(topLevelPath));

      const hasActiveChild = menuItem.menu_items?.some(sub => {
        const subPath = paths.find(p => parseInt(p.id) === sub.menu_item_id)?.path;
        return subPath && currentPath.startsWith(normalizePath(subPath));
      });

      if (isTopLevelActive || hasActiveChild) {
        setGroupActive([menuItem.main_menu_name]);
        break;
      }
    }
  }, [router.asPath, settings.navCollapsed, sourceMenu]);

  const handleTrainingPortalClick = async (e) => {
    logUserActivity({
      url_name: 'Training Portal Accessed',
      token
    })
    await userData.loginTrainingPortal(false)
  }

  return (
    <Box className="vertical-sidebar">
      {sourceMenu
        .filter(section => section.menuSection !== 'Dashboard' && section.menuSection !== 'Training Portal').sort((a, b) => {
          if (a.sortID === 1) return -1
          if (b.sortID === 1) return 1
          return a.sortID - b.sortID
        })
        .map(section => {
          const menus = filterActive(section.menu);
          if (menus.length === 0) return null;

          return (
            <Fragment key={section.sectionID}>
              {['Orders', 'Reports', 'Other'].includes(section.menuSection) && (
                <ListItem>
                  <Box className="navigation-title">
                    <Typography className="menu-title-sec-icon" variant="caption" sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}>
                      <Icon icon="mdi:dots-horizontal" fontSize="1.25rem" />
                    </Typography>
                    <Typography className="menu-title-sec" variant="caption" sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}>
                      {section.menuSection}
                    </Typography>
                  </Box>
                </ListItem>
              )}

              {menus
                .filter(menuItem => menuItem.main_menu_name !== 'Doctor Trends')
                .map(menuItem => {
                  const id = String(menuItem.main_menu_id);
                  const paths = menuPathsMap[id] || [];
                  const currentPath = normalizePath(router.asPath);

                  const topLevelPath = paths.find(p => p.name === menuItem.main_menu_name)?.path || "#";
                  const isActive = currentPath.startsWith(normalizePath(topLevelPath));
                  const shouldExpand = groupActive.includes(menuItem.main_menu_name);
                  return (
                    <Fragment key={id}>
                      <ListItem disablePadding sx={{ flexDirection: "column", px: 0 }}>
                        <ListItemButton
                          onClick={() => {
                            if (menuItem.menu_items.length > 0) {
                              setGroupActive(prev => prev.includes(menuItem.main_menu_name) ? [] : [menuItem.main_menu_name]);
                            } else if (topLevelPath && topLevelPath !== "#") {
                              router.push(topLevelPath);
                              if (hidden) setNavVisible(false);
                            }
                          }}
                          className={shouldExpand ? "expanded" : isActive ? "active" : ""}
                          sx={{
                            backgroundColor: isActive ? "primary.main" : "inherit",
                            color: isActive ? "common.white" : "inherit"
                          }}
                        >
                          <ListItemIcon>
                            <Icon icon={menuIconsMap[id]} fontSize="1.25rem" />
                          </ListItemIcon>
                          <MenuItemTextWrapper className={shouldExpand ? "expanded" : ""}>
                            <Typography noWrap>{menuItem.main_menu_name}</Typography>
                            {menuItem.menu_items.length > 0 && (
                              <Icon icon={shouldExpand ? "mdi:chevron-down" : "mdi:chevron-right"} fontSize="1.125rem" />
                            )}
                          </MenuItemTextWrapper>
                        </ListItemButton>


                        {menuItem.menu_items.length > 0 && (
                          <Collapse in={shouldExpand}>
                            {filterActive(menuItem.menu_items)
                              .sort((a, b) => {
                                if (menuItem.main_menu_id === 5) {
                                  if (a.menu_item_id === 13) return -1;
                                  if (b.menu_item_id === 13) return 1;
                                }
                                if (menuItem.main_menu_id === 6) {
                                  if (a.menu_item_id === 14) return -1;
                                  if (b.menu_item_id === 14) return 1;
                                }
                                if (menuItem.main_menu_id === 7) {
                                  if (a.menu_item_id === 19) return -1;
                                  if (b.menu_item_id === 19) return 1;
                                }
                                return 0;
                              })
                              .map(subItem => {
                                const subPath = paths.find(p => parseInt(p.id) === subItem.menu_item_id)?.path || "#";
                                const isSubActive = currentPath.startsWith(normalizePath(subPath));
                                // 🔹 Custom renaming logic
                                let displayName = subItem.menu_item_name;
                                if (menuItem.main_menu_id === 5) {
                                  if (subItem.menu_item_id === 13) displayName = "Create New Case";   // Create New Order → Create New Case
                                  if (subItem.menu_item_id === 1) displayName = "Saved Cases";       // Saved Orders → Saved Cases
                                  if (subItem.menu_item_id === 2) displayName = "Submitted Cases";
                                }
                                return (
                                  <ListItem disablePadding key={subItem.menu_item_id}>
                                    <MenuNavLink
                                      // onClick={() => subPath !== "#" && router.push(subPath)}
                                      onClick={() => {
                                        if (subPath !== "#") {
                                          router.push(subPath);
                                          if (hidden) setNavVisible(false);
                                        }
                                      }}
                                      className={isSubActive ? "active" : ""}
                                      sx={{ color: isSubActive ? "primary.main" : "inherit", cursor: "pointer" }}
                                    >
                                      <Typography noWrap sx={{ fontWeight: isSubActive ? 600 : 400 }}>
                                        {displayName}
                                        {((menuItem.main_menu_id === 5 && subItem.menu_item_id === 13) &&
                                          cartCounts.bill_facility_items > 0) && (
                                            <Chip
                                              size="small"
                                              label={cartCounts.bill_facility_items}
                                              color="success"
                                              sx={{ ml: 1, height: 22, minWidth: 22 }}
                                            />
                                          )}
                                        {((menuItem.main_menu_id === 6 && subItem.menu_item_id === 14) &&
                                          cartCounts.inventory_request_items > 0) && (
                                            <Chip
                                              size="small"
                                              label={cartCounts.inventory_request_items}
                                              color="error"
                                              sx={{ ml: 1, height: 22, minWidth: 22 }}
                                            />
                                          )}
                                      </Typography>
                                    </MenuNavLink>
                                  </ListItem>
                                );
                              })}
                          </Collapse>
                        )}

                      </ListItem>
                    </Fragment>
                  );
                })}
            </Fragment>
          );
        })}
      {sourceMenu.filter(item => item.menu.some(m => m.isActive === 1)).some(item => item.menuSection === 'Training Portal' && item.sectionID === 6) && (
        <Box
          sx={{
            mt: 4,
            px: 2,
            pb: 2,
            textAlign: 'center'
          }}
        >
          <Box
            className="training-portal"
            onClick={(e) => handleTrainingPortalClick(e)}
            sx={{
              border: '1px solid',
              px: 3,
              py: 2,
              mt: 6,
              fontWeight: 600,
              textTransform: 'capitalize',
              display: 'inline-block',
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: 'rgba(30, 30, 30, 0.08)',
              },
            }}
          >
            <IconButton sx={{ color: "text.secondary" }}>
              <Icon icon='mdi:lifebuoy' />
            </IconButton>

            <Typography sx={{ fontSize: '15px' }}>
              Training portal
            </Typography>
          </Box>
        </Box>
      )}
    </Box >
  );
};

export default VerticalNavItems;

