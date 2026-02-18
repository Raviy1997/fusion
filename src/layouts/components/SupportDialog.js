import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import { styled } from '@mui/material/styles'
import Icon from 'src/@core/components/icon'
import LiveHelpOutlinedIcon from '@mui/icons-material/LiveHelpOutlined';

const CustomCloseButton = styled(IconButton)(({ theme }) => ({
  top: 10,
  right: 10,
  color: theme.palette.grey[500],
  position: 'absolute',
  '&:hover': {
    backgroundColor: theme.palette.grey[100]
  }
}))

const SupportDialog = () => {
  const [open, setOpen] = useState(false)

  const handleOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)

  const handleSubmitTicket = () => {
    window.open('https://form.asana.com/?k=q9XuzsusoSExv5z5wxs_Pw&d=1159476662176290', '_blank')
  }

  return (
    <>


      <IconButton
        onClick={handleOpen}
        color="inherit"
        sx={{
          p: 1,
        }}
      >
        <LiveHelpOutlinedIcon fontSize="medium" />
      </IconButton>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            position: 'relative',
            overflow: 'visible'
          }
        }}
      >
        <CustomCloseButton onClick={handleClose}>
          <Icon icon="tabler:x" fontSize="1.25rem" />
        </CustomCloseButton>

        <DialogContent sx={{ pt: 6, pb: 4, px: 6 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
            Need help?
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
            Our support team is ready to assist you.
          </Typography>

          {/* Call Support Section */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 3,
              p: 3,
              mb: 2,
              borderRadius: 1,
              border: theme => `1px solid ${theme.palette.divider}`,
              backgroundColor: 'background.paper'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
                borderRadius: '50%',
                backgroundColor: '#FFF8E1'
              }}
            >
              <Icon icon="tabler:phone" fontSize="1.25rem" style={{ color: '#FFB400' }} />
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Call Support
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                <Link
                  href="tel:602-860-9676"
                  underline="hover"
                  sx={{ color: 'primary.main', fontWeight: 900 }}
                >
                  602-860-9676
                </Link>
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Mon–Fri · 8am – 5pm MST
              </Typography>
            </Box>
          </Box>

          {/* Email Section */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 3,
              p: 3,
              mb: 4,
              borderRadius: 1,
              border: theme => `1px solid ${theme.palette.divider}`,
              backgroundColor: 'background.paper'
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
                borderRadius: '50%',
                backgroundColor: '#FFF8E1'
              }}
            >
              <Icon icon="tabler:mail" fontSize="1.25rem" style={{ color: '#FFB400' }} />
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Email
              </Typography>
              <Link
                href="mailto:support@fusionorthopedics.com"
                underline="hover"
                sx={{ color: 'primary.main', fontWeight: 500 }}
              >
                support@fusionorthopedics.com
              </Link>
            </Box>
          </Box>

          {/* Submit Ticket Button */}
          <Button
            fullWidth
            variant="contained"
            onClick={handleSubmitTicket}
            sx={{
              backgroundColor: '#FFB400',
              color: '#fff',
              fontWeight: 600,
              py: 1.5,
              '&:hover': {
                backgroundColor: '#E5A200'
              }
            }}
          >
            Submit a Ticket
          </Button>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default SupportDialog
