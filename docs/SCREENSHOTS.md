# ChatKGK Admin in pictures

[Back to ChatKGK Admin](../README.md)

These screenshots show an isolated demo with fictional accounts, sample requests and local model activity. No employee records or prompt contents are shown.

## Sign in

Administrators can open the panel using the shield above their account in ChatKGK. This example uses local sign-in.

![ChatKGK Admin sign-in with empty email and password fields](screenshots/login.png)

## Find a user

Search **Users** for an account and check its role before changing access.

![User management with sample employee, developer and administrator accounts](screenshots/users.png)

## Decide who can build

**Access → Roles** separates everyday chat from authoring. The developer role can build agents and integrations without granting access to the admin panel.

![Access management showing ADMIN, DEVELOPER and USER roles](screenshots/roles.png)

## Decide who can use a tool

**Access → Groups** lets you assign tools by department or grant one tool at a time. For example, Economy has read-only demo SQL. People Finder and Product Search are audiences for future agents, not live data connections.

![Department, agent audience and tool groups in the Access panel](screenshots/groups.png)

## Review a request

In **Tool requests**, compare the requested tool with the reason. Approving adds the person to that tool's group. To withdraw access later, review their memberships under **Access → Groups**.

![Pending KGK SQL and Python requests with reasons and Approve and Deny actions](screenshots/requests.png)

## Review usage

**Activity → Usage** breaks down requests, failures and tokens by user and model. Start here when totals are enough. Prompt logs and the admin access log have separate tabs.

![Activity showing usage totals for one demo account and two local model routes](screenshots/activity.png)
