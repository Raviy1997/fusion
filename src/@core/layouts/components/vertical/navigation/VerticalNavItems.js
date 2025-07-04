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

const menuIcons = {
  "Dashboard": "mdi:home-outline",
  "Products": "mdi:cube",
  "TrayMinder": "mdi:lightning-bolt-outline",
  "Sales Orders Cases": "mdi:cash-check",
  "Inventory Orders": "mdi:cart-plus",
  "Sales": "mdi:shopping",
  "Inventory": "mdi:package-variant-closed",
  "Miscellaneous": "mdi:lightning-bolt-outline",
  "DoctorTrends": "mdi:pulse",
  "My Team": "mdi:account-multiple-outline",
  "Forms": "mdi:cloud-arrow-up-outline",
  "Resource Center": "mdi:file-outline"
};



const menuPath = {
  "Products": [
    { name: "Products", path: "/products/" }
  ],
  "TrayMinder": [
    { name: "TrayMinder", path: "/trayMinder/" }
  ],
  "Sales Orders Cases": [
    { name: "Saved Orders", path: "/sales/orders-without-po/" },
    { name: "Submitted Orders", path: "/sales/orders-with-po/" },
    { name: "Create New Order", path: "/sales/bill-facility/" },
    { name: "Override Requests", path: "/sales/override-requests/" }
  ],
  "Inventory Orders": [
    { name: "Saved Orders", path: "/inventory/savedOrders/" },
    { name: "Submitted Orders", path: "/inventory/submittedOrders/" },
    { name: "Create New Order", path: "/inventory/createInventoryOrder/" }
  ],
  "Sales": [
    { name: "Commission Summary", path: "/report/sales/sales-commission-summary/" },
    { name: "Order Summary", path: "/report/sales/sales-order-summary/" },
    { name: "Itemized Sales", path: "/report/sales/itemizedSales/" }
  ],
  "Inventory": [
    { name: "Available For Sale", path: "/report/inventory/availableForSale/" }
  ],
  "Miscellaneous": [
    { name: "Sales Order With Prcing", path: "/report/miscellaneous/salesOrderWithPricing/" },
    { name: "Sales Order Without Prcing", path: "/report/miscellaneous/salesOrderWithoutPricing/" },
    { name: "Royalty Report", path: "/report/miscellaneous/royaltyReport/" }
  ],
  "DoctorTrends": [
    { name: "DoctorTrends", path: "/report/doctor/" }
  ],
  "My Team": [
    { name: "My Distributor", path: "/myteam/mydistributors/" },
    { name: "My Physicians", path: "/my-doctors/" },
    { name: "My Facilities", path: "/myteam/myfacilities/" }
  ],
  "Forms": [
    { name: "Forms", path: "/forms/" }
  ],
  "Resource Center": [
    { name: "Resource Center", path: "/resourceCenter/" }
  ]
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
  '&:hover': {
    backgroundColor: theme.palette.action.hover
  },
  '&.active': {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.common.white
  }
}));

const VerticalNavItems = ({ settings, groupActive, setGroupActive }) => {
  const router = useRouter();

  const userData = useAuth()
  const { cartCounts } = useCart();


  const menuData = userData?.user?.roleMenu || [];
  const customMenuAccess = userData?.user?.custom_menu_accessibility || null;


  const handleGroupClick = (title, path, hasSubMenuItems) => {
    setGroupActive(prev => {
      if (prev.includes(title)) {
        return [];
      }

      return hasSubMenuItems ? [title] : [];
    });

    // if (path) {
    //   router.push(path);
    // }
    if (!hasSubMenuItems && path && path !== "#") {
      router.push(path);
    }
  };

  const normalizePath = path => path?.replace(/\/$/, "").toLowerCase();


  const sourceMenu = customMenuAccess ?? menuData;
  const showAll = !customMenuAccess;

  // const filterActive = (items) => showAll ? items : items.filter(item => item.isActive === 1);

  // const filterActive = (menuList = []) => {
  //   if (!Array.isArray(menuList)) return [];

  //   return menuList
  //     .filter(item => item?.isActive === 1)
  //     .map(item => ({
  //       ...item,
  //       menu_items: Array.isArray(item.menu_items)
  //         ? item.menu_items.filter(sub => sub?.isActive === 1)
  //         : []
  //     }));
  // };

  // const filterActive = (menuList = []) => {
  //   if (!Array.isArray(menuList)) return [];

  //   return menuList
  //     .filter(item => {
  //       if (item?.isActive !== 1) return false;

  //       // If there are no submenus, keep it
  //       if (!Array.isArray(item.menu_items) || item.menu_items.length === 0) return true;

  //       // Filter active submenus
  //       const activeSubItems = item.menu_items.filter(sub => sub?.isActive === 1);

  //       // If at least one submenu is active, keep it
  //       return activeSubItems.length > 0;
  //     })
  //     .map(item => ({
  //       ...item,
  //       menu_items: Array.isArray(item.menu_items)
  //         ? item.menu_items.filter(sub => sub?.isActive === 1)
  //         : []
  //     }));
  // };

  const filterActive = (menu = []) =>
    menu.filter(menuItem => {
      if (menuItem.isActive !== 1) return false;

      // If no submenus, include it directly
      if (!Array.isArray(menuItem.menu_items) || menuItem.menu_items.length === 0) return true;

      // Include if it has at least one active submenu
      const activeSubMenus = menuItem.menu_items.filter(sub => sub.isActive === 1);
      return activeSubMenus.length > 0;
    });



  useEffect(() => {
    if (settings.navCollapsed) {
      setGroupActive([]);
      return;
    }

    const currentPath = normalizePath(router.asPath);

    // const sourceMenuItems = (customMenuAccess ?? menuData).flatMap(section => filterActive(section.menu));
    const sourceMenuItems = (customMenuAccess ?? menuData)?.flatMap(section => filterActive(section?.menu ?? [])
    );

    for (let menuItem of sourceMenuItems) {
      const menuPaths = menuPath[menuItem.main_menu_name] || [];

      const topLevelPath = menuPaths.find(p => p.name === menuItem.main_menu_name)?.path;
      const hasActiveTopLevel = topLevelPath && currentPath.startsWith(normalizePath(topLevelPath));

      const hasActiveChild = menuItem.menu_items.some((subItem) => {
        const subPath = menuPaths.find(p => p.name === subItem.menu_item_name)?.path;
        return subPath && currentPath.startsWith(normalizePath(subPath));
      });

      if (hasActiveTopLevel || hasActiveChild) {
        setGroupActive([menuItem.main_menu_name]);
        break;
      }
    }
  }, [router.asPath, settings.navCollapsed, customMenuAccess, menuData]);


  return (
    <Box className="vertical-sidebar">
      {/* {sourceMenu
        // .filter((item) => item.menuSection !== 'Training Portal')
        .filter(section => section.menuSection !== 'Dashboard' && section.menuSection !== 'Training Portal')
        .map((section) => {
          if (section.menu.length === 0) return null;

          const hasSubMenus = filterActive(section.menu).some((menuItem) => menuItem.menu_items.length > 0); */}

      {sourceMenu
        .filter(section => section.menuSection !== 'Dashboard' && section.menuSection !== 'Training Portal')
        .map(section => {
          const filteredMenus = filterActive(section.menu);

          if (filteredMenus.length === 0) return null;

          const hasSubMenus = filteredMenus.some(menuItem => {
            const subMenus = menuItem.menu_items || [];
            return subMenus.filter(sub => sub.isActive === 1).length > 0;
          });

          return (
            <Fragment key={section.sectionID}>
              {/* Section Title */}
              {/* {hasSubMenus && ( */}
              {/* <ListItem>
                <Link href={section.path || "#"} passHref legacyBehavior>
                  <Box className="navigation-title">
                    <Typography
                      className="menu-title-sec-icon"
                      variant="caption"
                      sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}
                    >
                      <Icon icon="mdi:dots-horizontal" fontSize="1.25rem" />
                    </Typography>
                    <Typography
                      className="menu-title-sec"
                      variant="caption"
                      sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}
                    >
                      {section.menuSection}
                    </Typography>
                  </Box>
                </Link>
              </ListItem> */}
              {filterActive(section.menu).length > 1 ||
                filterActive(section.menu).some(menu => filterActive(menu.menu_items || []).length > 0) ? (
                <ListItem>
                  <Box className="navigation-title">
                    <Typography
                      className="menu-title-sec-icon"
                      variant="caption"
                      sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}
                    >
                      <Icon icon="mdi:dots-horizontal" fontSize="1.25rem" />
                    </Typography>
                    <Typography
                      className="menu-title-sec"
                      variant="caption"
                      sx={{ pl: 2, pt: 2, color: "text.secondary", width: "100%" }}
                    >
                      {section.menuSection}
                    </Typography>
                  </Box>
                </ListItem>
              ) : null}
              {/* )} */}

              {/* Menu Items */}
              {/* {section.menu.filter(menuItem => menuItem.isActive === 1).map((menuItem) => { */}

              {filterActive(section.menu)
                // .filter(menuItem => menuItem.main_menu_name !== 'DoctorTrends')
                .map((menuItem) => {
                  const currentPath = normalizePath(router.asPath);
                  const menuPaths = menuPath[menuItem.main_menu_name] || [];
                  const topLevelPath = menuPaths.find(p => p.name === menuItem.main_menu_name)?.path || "#";
                  const isActive = topLevelPath && currentPath.startsWith(normalizePath(topLevelPath));
                  const hasActiveChild = menuItem.menu_items.some((subItem) => {
                    const subPath = menuPaths.find(p => p.name === subItem.menu_item_name)?.path;
                    return subPath && currentPath.startsWith(normalizePath(subPath));
                  });
                  // const shouldExpand = groupActive.includes(menuItem.main_menu_name) || hasActiveChild;
                  const shouldExpand = groupActive.includes(menuItem.main_menu_name);

                  return (
                    <Fragment key={menuItem.main_menu_id}>
                      <ListItem disablePadding sx={{ flexDirection: "column", px: 0 }}>
                        <ListItemButton
                          onClick={() => handleGroupClick(menuItem.main_menu_name, topLevelPath, menuItem.menu_items.length > 0)}
                          // onClick={() => {
                          //   if (menuItem.menu_items.length === 0) {
                          //     if (topLevelPath && topLevelPath !== "#") {
                          //       router.push(topLevelPath);
                          //     }
                          //   } else {
                          //     handleGroupClick(menuItem.main_menu_name, topLevelPath, true);
                          //   }
                          // }}
                          className={shouldExpand ? "expanded" : isActive ? "active" : ""}
                          sx={{
                            backgroundColor: isActive ? "primary.main" : "inherit",
                            color: isActive ? "common.white" : "inherit",
                            "&:hover": { backgroundColor: "action.hover" }
                          }}
                        >
                          <ListItemIcon>
                            <Icon
                              icon={menuIcons[menuItem.main_menu_name] || "mdi:help-circle-outline"}
                              fontSize="1.25rem"
                            />
                          </ListItemIcon>

                          <MenuItemTextWrapper className={shouldExpand ? "expanded" : ""}>
                            <Typography noWrap>{menuItem.main_menu_name}</Typography>
                            {menuItem.menu_items.length > 0 && (
                              <Icon
                                icon={shouldExpand ? "mdi:chevron-down" : "mdi:chevron-right"}
                                fontSize="1.125rem"
                              />
                            )}
                          </MenuItemTextWrapper>
                        </ListItemButton>

                        {menuItem.menu_items.length > 0 && (
                          <Collapse in={shouldExpand}>
                            {/* {menuItem.menu_items.filter(subItem => subItem.isActive === 1).map((subItem) => { */}

                            {filterActive(menuItem.menu_items).map((subItem) => {
                              const subPath = menuPaths.find(p => p.name === subItem.menu_item_name)?.path || "#";
                              const isSubActive = currentPath.startsWith(normalizePath(subPath));
                              return (
                                <ListItem disablePadding key={subItem.menu_item_id}>
                                  <MenuNavLink
                                    component={menuItem.menu_items.length > 0 ? "div" : "a"}
                                    onClick={() => {
                                      if (subPath && subPath !== "#") {
                                        router.push(subPath);
                                      }
                                    }}
                                    className={isSubActive ? "active" : ""}
                                    sx={{
                                      color: isSubActive ? "primary.main" : "inherit",
                                      cursor: "pointer",
                                    }}
                                  >

                                    <Typography noWrap sx={{ fontWeight: isSubActive ? 600 : 400 }}>
                                      {subItem.menu_item_name}
                                      <Typography variant='span' sx={{ marginLeft: '10px' }}>
                                        {menuItem.main_menu_name === 'Sales Orders Cases' &&
                                          subItem.menu_item_name === 'Create New Order' &&
                                          cartCounts.bill_facility_items > 0 && (
                                            <Chip
                                              size="small"
                                              label={cartCounts.bill_facility_items}
                                              color="success"
                                              sx={{
                                                ml: 1,
                                                height: 22,
                                                minWidth: 22,
                                                '& .MuiChip-label': { px: 1.5, textTransform: 'capitalize' }
                                              }}
                                            />
                                          )}
                                        {menuItem.main_menu_name === 'Inventory Orders' &&
                                          subItem.menu_item_name === 'Create New Order' &&
                                          cartCounts.inventory_request_items > 0 && (
                                            <Chip
                                              size="small"
                                              label={cartCounts.inventory_request_items}
                                              color="error"
                                              sx={{
                                                ml: 1,
                                                height: 22,
                                                minWidth: 22,
                                                '& .MuiChip-label': { px: 1.5, textTransform: 'capitalize' }
                                              }}
                                            />
                                          )}
                                      </Typography>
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
          <Link href="/training-portal" passHref legacyBehavior>
            <Box className="training-portal" sx={{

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
            }}>
              <IconButton sx={{ color: "text.secondary" }}>
                <Icon icon='mdi:lifebuoy'></Icon>
              </IconButton>

              <Typography sx={{ fontSize: '15px' }}
                component="a"
              >
                Training portal
              </Typography>
            </Box>
          </Link>
        </Box>
      )}
    </Box>
  );
}

export default VerticalNavItems;
