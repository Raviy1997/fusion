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
import { IconButton } from '@mui/material';
import { useAuth } from 'src/hooks/authentication/useAuth';

// const menuData = [
//   {
//     "menu": [
//       {
//         "isActive": 0,
//         "menu_items": [],
//         "main_menu_id": 1,
//         "main_menu_name": "Dashboard"
//       }
//     ],
//     "sectionID": 1,
//     "menuSection": "Dashboard"
//   },
//   {
//     "menu": [
//       {
//         "isActive": 0,
//         "menu_items": [],
//         "main_menu_id": 2,
//         "main_menu_name": "Products",
//         // "path": '/products/'

//       }
//     ],
//     "sectionID": 2,
//     "menuSection": "Products"
//   },
//   {
//     "menu": [
//       {
//         "isActive": 0,
//         "menu_items": [],
//         "main_menu_id": 14,
//         "main_menu_name": "TrayMinder",
//         // "path": '/trayMinder/'

//       }
//     ],
//     "sectionID": 7,
//     "menuSection": "TrayMinder"
//   },
//   {
//     "menu": [
//       {
//         "isActive": 0,
//         "menu_items": [
//           {
//             "isActive": 0,
//             "menu_item_id": 1,
//             "menu_item_name": "Saved Orders",
//             // "path": '/sales/createSalesOrder/'
//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 2,
//             "menu_item_name": "Submitted Orders",
//             // "path": '/sales/savedOrders/'
//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 13,
//             "menu_item_name": "Create New Order",
//             // "path": '/sales/submittedOrders/'
//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 17,
//             "menu_item_name": "Override Requests",
//             "path": '#'
//           }
//         ],
//         "main_menu_id": 5,
//         "main_menu_name": "Sales Orders"
//       },
//       {
//         "isActive": 0,
//         "menu_items": [
//           {
//             "isActive": 0,
//             "menu_item_id": 3,
//             "menu_item_name": "Saved Orders",
//             // "path": '/inventory/createInventoryOrder/'

//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 4,
//             "menu_item_name": "Submitted Orders",
//             // "path": '/inventory/savedOrders/'
//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 14,
//             "menu_item_name": "Create New Order",
//             // "path": '/inventory/submittedOrders/'
//           }
//         ],
//         "main_menu_id": 6,
//         "main_menu_name": "Inventory Orders"
//       }
//     ],
//     "sectionID": 9,
//     "menuSection": "Orders"
//   },
//   {
//     "menu": [
//       {
//         "isActive": 0,
//         "menu_items": [
//           {
//             "isActive": 0,
//             "menu_item_id": 5,
//             "menu_item_name": "Commission Summary",
//             // "path": '/report/sales/salesCommissionSummary/'

//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 6,
//             "menu_item_name": "Order Summary",
//             // "path": '/report/sales/salesOrderSummary/'
//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 16,
//             "menu_item_name": "Itemized Sales",
//             "path": '#'
//           }
//         ],
//         "main_menu_id": 7,
//         "main_menu_name": "Sales"
//       },
//       {
//         "isActive": 0,
//         "menu_items": [
//           {
//             "isActive": 0,
//             "menu_item_id": 7,
//             "menu_item_name": "Available For Sale",
//             // "path": '/report/inventory/availableForSale/',
//           }
//         ],
//         "main_menu_id": 8,
//         "main_menu_name": "Inventory"
//       },
//       {
//         "isActive": 0,
//         "menu_items": [
//           {
//             "isActive": 0,
//             "menu_item_id": 8,
//             "menu_item_name": "Sales Order With Prcing",
//             // "path": '/report/miscellaneous/salesOrderWithPricing/'
//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 9,
//             "menu_item_name": "Sales Order Without Prcing",
//             // "path": '/report/miscellaneous/salesOrderWithoutPricing/'
//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 15,
//             "menu_item_name": "Royalty Report",
//             // "path": '/report/miscellaneous/royaltyReport/'
//           }
//         ],
//         "main_menu_id": 9,
//         "main_menu_name": "Miscellaneous"
//       },
//       {
//         "isActive": 0,
//         "menu_items": [],
//         "main_menu_id": 99,
//         "main_menu_name": "Doctor Trends"
//       }
//     ],
//     "sectionID": 4,
//     "menuSection": "Reports"
//   },

//   {
//     "menu": [
//       {
//         "isActive": 0,
//         "menu_items": [
//           {
//             "isActive": 0,
//             "menu_item_id": 10,
//             "menu_item_name": "My Distributor",
//             // "path": '/myteam/mydistributors/',
//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 11,
//             "menu_item_name": "My Physicians",
//             // "path": '/myteam/mydoctors/'

//           },
//           {
//             "isActive": 0,
//             "menu_item_id": 12,
//             "menu_item_name": "My Facilities",
//             // "path": '/myteam/myfacilities/'

//           }
//         ],
//         "main_menu_id": 10,
//         "main_menu_name": "My Team"
//       },
//       {
//         "isActive": 0,
//         "menu_items": [],
//         "main_menu_id": 11,
//         "main_menu_name": "Forms",
//         // "path": '/forms/'

//       },
//       {
//         "isActive": 0,
//         "menu_items": [],
//         "main_menu_id": 12,
//         "main_menu_name": "Resource Center",
//         // "path": '/resourceCenter/'

//       }
//     ],
//     "sectionID": 5,
//     "menuSection": "Other"
//   },


//   {
//     "menu": [],
//     "sectionID": 8,
//     "menuSection": "Reports"
//   },

// ]

const menuIcons = {
  "Dashboard": "mdi:home-outline",
  "Products": "mdi:cube",
  "TrayMinder": "mdi:lightning-bolt-outline",
  "Sales Orders": "mdi:cash-check",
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
  "Sales Orders": [
    { name: "Saved Orders", path: "/sales/savedOrders/" },
    { name: "Submitted Orders", path: "/sales/submittedOrders/" },
    { name: "Create New Order", path: "/sales/createSalesOrder/" },
    { name: "Override Requests", path: "/sales/overrideRequests/" }
  ],
  "Inventory Orders": [
    { name: "Saved Orders", path: "/inventory/savedOrders/" },
    { name: "Submitted Orders", path: "/inventory/submittedOrders/" },
    { name: "Create New Order", path: "/inventory/createInventoryOrder/" }
  ],
  "Sales": [
    { name: "Commission Summary", path: "/report/sales/salesCommissionSummary/" },
    { name: "Order Summary", path: "/report/sales/salesOrderSummary/" }
  ],
  "Inventory": [
    { name: "Available For Sale", path: "/report/inventory/availableForSale/" }
  ],
  "Miscellaneous": [
    { name: "Sales Order With Prcing", path: "/report/miscellaneous/salesOrderWithPricing/" },
    { name: "Sales Order Without Prcing", path: "/report/miscellaneous/salesOrderWithoutPricing/" },
    { name: "Royalty Report", path: "/report/miscellaneous/royaltyReport/" }
  ],
  "My Team": [
    { name: "My Distributor", path: "/myteam/mydistributors/" },
    { name: "My Physicians", path: "/myteam/mydoctors/" },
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
  transition: 'opacity .25s ease-in-out'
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

  // const handleGroupClick = (title, path) => {
  //   setGroupActive(prev =>
  //     prev.includes(title) ? prev.filter(item => item !== title) : [...prev, title]
  //   );

  //   if (path) {
  //     router.push(path);
  //   }
  // };



  const menuData = userData?.user?.roleMenu || [];
  const customMenuAccess = userData?.user?.custom_menu_accessibility || null;


  const handleGroupClick = (title, path, hasSubMenuItems) => {
    setGroupActive(prev => {
      if (prev.includes(title)) {
        return [];
      }

      return hasSubMenuItems ? [title] : [];
    });

    if (path) {
      router.push(path);
    }
  };

  const normalizePath = path => path?.replace(/\/$/, "").toLowerCase();

  useEffect(() => {
    if (settings.navCollapsed) setGroupActive([]);
  }, [settings.navCollapsed]);

  const sourceMenu = customMenuAccess ?? menuData;
  const showAll = !customMenuAccess;

  const filterActive = (items) => showAll ? items : items.filter(item => item.isActive === 1);
  return (
    <Box className="vertical-sidebar">

      {sourceMenu.filter((item) => item.menuSection !== 'Training Portal').map((section) => {
        if (section.menu.length === 0) return null;

        const hasSubMenus = filterActive(section.menu).some((menuItem) => menuItem.menu_items.length > 0);

        return (
          <Fragment key={section.sectionID}>
            {/* Section Title */}
            {hasSubMenus && (
              <ListItem>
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
              </ListItem>
            )}

            {/* Menu Items */}
            {/* {section.menu.filter(menuItem => menuItem.isActive === 1).map((menuItem) => { */}

            {filterActive(section.menu).map((menuItem) => {
              const currentPath = normalizePath(router.pathname);
              const menuPaths = menuPath[menuItem.main_menu_name] || [];
              const topLevelPath = menuPaths.find(p => p.name === menuItem.main_menu_name)?.path || "#";
              const isActive = topLevelPath && currentPath.startsWith(normalizePath(topLevelPath));
              const hasActiveChild = menuItem.menu_items.some((subItem) => {
                const subPath = menuPaths.find(p => p.name === subItem.menu_item_name)?.path;
                return subPath && currentPath.startsWith(normalizePath(subPath));
              });
              const shouldExpand = groupActive.includes(menuItem.main_menu_name) || hasActiveChild;

              return (
                <Fragment key={menuItem.main_menu_id}>
                  <ListItem disablePadding sx={{ flexDirection: "column", px: 0 }}>
                    <ListItemButton
                      onClick={() => handleGroupClick(menuItem.main_menu_name, topLevelPath, menuItem.menu_items.length > 0)}
                      className={isActive ? "active" : ""}
                      sx={{
                        backgroundColor: isActive ? "primary.main" : "inherit",
                        color: isActive ? "common.white" : "inherit",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                    >
                      <ListItemIcon>
                        <Icon
                          icon={menuIcons[menuItem.main_menu_name] || "mdi:help-circle-outline"}
                          fontSize="1.25rem"
                        />
                      </ListItemIcon>
                      <MenuItemTextWrapper>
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
                                component="a"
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
              <IconButton>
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
