use anchor_lang::prelude::*;
use anchor_spl::token::{self, Burn, Mint, MintTo, Token, TokenAccount, Transfer};

declare_id!("HHfqXJ9sZNNRJZGonfinA8gNY7vLpJ9tyrFQ4eAiQsgK");

#[program]
pub mod coin_token {
    use super::*;

    pub fn initialize_user(ctx: Context<InitializeUser>) -> Result<()> {
        let user_state = &mut ctx.accounts.user_state;
        user_state.wallet = ctx.accounts.user.key();
        user_state.signup_bonus_claimed = false;
        user_state.bump = ctx.bumps.user_state;
        Ok(())
    }

    pub fn mint_signup_bonus(ctx: Context<MintBonus>, amount: u64) -> Result<()> {
        require!(!ctx.accounts.user_state.signup_bonus_claimed, CoinError::SignupBonusAlreadyClaimed);
        require!(amount > 0, CoinError::InvalidAmount);

        let cpi_accounts = MintTo {
            mint: ctx.accounts.mint.to_account_info(),
            to: ctx.accounts.user_token_account.to_account_info(),
            authority: ctx.accounts.mint_authority.to_account_info(),
        };
        token::mint_to(
            CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts),
            amount,
        )?;

        let user_state = &mut ctx.accounts.user_state;
        user_state.signup_bonus_claimed = true;
        Ok(())
    }

    pub fn burn_quiz_tokens(ctx: Context<BurnTokens>, amount: u64) -> Result<()> {
        require!(amount > 0, CoinError::InvalidAmount);
        let cpi_accounts = Burn {
            mint: ctx.accounts.mint.to_account_info(),
            from: ctx.accounts.user_token_account.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        token::burn(
            CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts),
            amount,
        )
    }

    pub fn burn_paper_tokens(ctx: Context<BurnTokens>, amount: u64) -> Result<()> {
        require!(amount > 0, CoinError::InvalidAmount);
        let cpi_accounts = Burn {
            mint: ctx.accounts.mint.to_account_info(),
            from: ctx.accounts.user_token_account.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        token::burn(
            CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts),
            amount,
        )
    }

    pub fn mint_upload_reward(ctx: Context<MintReward>, amount: u64, upload_id: String) -> Result<()> {
        require!(!upload_id.is_empty(), CoinError::UploadIdRequired);
        require!(amount <= 50, CoinError::RewardTooHigh);

        let cpi_accounts = MintTo {
            mint: ctx.accounts.mint.to_account_info(),
            to: ctx.accounts.user_token_account.to_account_info(),
            authority: ctx.accounts.mint_authority.to_account_info(),
        };
        token::mint_to(
            CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts),
            amount,
        )?;

        emit!(UploadRewardMinted {
            wallet: ctx.accounts.user.key(),
            amount,
            upload_id,
        });

        Ok(())
    }

    pub fn transfer_tokens(ctx: Context<TransferTokens>, amount: u64) -> Result<()> {
        require!(amount > 0, CoinError::InvalidAmount);

        let cpi_accounts = Transfer {
            from: ctx.accounts.from_token_account.to_account_info(),
            to: ctx.accounts.to_token_account.to_account_info(),
            authority: ctx.accounts.from_user.to_account_info(),
        };

        token::transfer(
            CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts),
            amount,
        )
    }

    pub fn get_balance(ctx: Context<GetBalance>) -> Result<u64> {
        let balance = ctx.accounts.user_token_account.amount;
        emit!(BalanceRead {
            wallet: ctx.accounts.user.key(),
            amount: balance,
        });
        Ok(balance)
    }
}

#[derive(Accounts)]
pub struct InitializeUser<'info> {
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(
        init,
        payer = user,
        space = 8 + UserState::INIT_SPACE,
        seeds = [b"user", user.key().as_ref()],
        bump
    )]
    pub user_state: Account<'info, UserState>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct MintBonus<'info> {
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(
        mut,
        seeds = [b"user", user.key().as_ref()],
        bump = user_state.bump,
        has_one = wallet @ CoinError::UserWalletMismatch
    )]
    pub user_state: Account<'info, UserState>,
    /// CHECK: checked by has_one in user_state
    pub wallet: AccountInfo<'info>,
    #[account(mut)]
    pub mint: Account<'info, Mint>,
    #[account(mut, constraint = user_token_account.owner == user.key() @ CoinError::UserWalletMismatch)]
    pub user_token_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub mint_authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct BurnTokens<'info> {
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(mut)]
    pub mint: Account<'info, Mint>,
    #[account(mut, constraint = user_token_account.owner == user.key() @ CoinError::UserWalletMismatch)]
    pub user_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct MintReward<'info> {
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(mut)]
    pub mint: Account<'info, Mint>,
    #[account(mut, constraint = user_token_account.owner == user.key() @ CoinError::UserWalletMismatch)]
    pub user_token_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub mint_authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct TransferTokens<'info> {
    #[account(mut)]
    pub from_user: Signer<'info>,
    #[account(mut, constraint = from_token_account.owner == from_user.key() @ CoinError::UserWalletMismatch)]
    pub from_token_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub to_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct GetBalance<'info> {
    pub user: Signer<'info>,
    #[account(constraint = user_token_account.owner == user.key() @ CoinError::UserWalletMismatch)]
    pub user_token_account: Account<'info, TokenAccount>,
}

#[account]
#[derive(InitSpace)]
pub struct UserState {
    pub wallet: Pubkey,
    pub signup_bonus_claimed: bool,
    pub bump: u8,
}

#[event]
pub struct UploadRewardMinted {
    pub wallet: Pubkey,
    pub amount: u64,
    pub upload_id: String,
}

#[event]
pub struct BalanceRead {
    pub wallet: Pubkey,
    pub amount: u64,
}

#[error_code]
pub enum CoinError {
    #[msg("Signup bonus was already claimed")]
    SignupBonusAlreadyClaimed,
    #[msg("Invalid amount")]
    InvalidAmount,
    #[msg("Upload id is required")]
    UploadIdRequired,
    #[msg("Reward amount cannot exceed 50 tokens")]
    RewardTooHigh,
    #[msg("Wallet mismatch for token account owner")]
    UserWalletMismatch,
}
